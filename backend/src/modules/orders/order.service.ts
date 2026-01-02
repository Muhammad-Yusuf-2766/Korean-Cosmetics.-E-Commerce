import crypto from 'crypto'
import mongoose, { Types } from 'mongoose'
import { AddressModel } from '../addresses/address.model.js'
import { CartModel } from '../cart/cart.model.js'
import { ProductModel } from '../catalog/product/product.model.js'
import { OrderModel } from './order.model.js'

function makeOrderNo() {
	// 20260102-AB12CD (oddiy, unique bo‘lish ehtimoli yuqori)
	const ymd = new Date().toISOString().slice(0, 10).replace(/-/g, '')
	const rand = crypto.randomBytes(3).toString('hex').toUpperCase()
	return `${ymd}-${rand}`
}

async function resolveAddressSnapshot(userId: string, input: any) {
	// 1) address yuborilgan bo'lsa, o'shani snapshot qilamiz
	if (input.address) return input.address

	// 2) addressId bo'lsa, DB'dan topamiz (userga tegishli bo'lishi shart)
	if (input.addressId) {
		const addr = await AddressModel.findOne({
			_id: input.addressId,
			userId,
		}).lean()
		if (!addr) {
			const err: any = new Error('Address not found')
			err.statusCode = 404
			throw err
		}

		return {
			receiverName: addr.receiverName,
			phone: addr.phone,
			country: addr.country,
			city: addr.city,
			state: addr.state ?? undefined,
			zipcode: addr.zipcode,
			address1: addr.address1,
			address2: addr.address2 ?? undefined,
		}
	}

	const err: any = new Error('Address is required (addressId or address)')
	err.statusCode = 400
	throw err
}

/**
 * Stock reserve:
 * - checkout paytida variants.reservedQty += qty
 * Keyin pay bo'lganda:
 * - stockQty -= qty
 * - reservedQty -= qty
 */
async function reserveStock(
	session: mongoose.ClientSession | null,
	items: any[]
) {
	for (const it of items) {
		const product = await ProductModel.findById(it.productId).session(
			session ?? null
		)
		if (!product || product.status !== 'active') {
			const err: any = new Error('Product not found')
			err.statusCode = 404
			throw err
		}

		const variant = (product.variants ?? []).find((v: any) =>
			v._id.equals(it.variantId)
		)
		if (!variant || variant.isActive === false) {
			const err: any = new Error('Variant not found')
			err.statusCode = 404
			throw err
		}

		const available = (variant.stockQty ?? 0) - (variant.reservedQty ?? 0)
		if (available < it.qty) {
			const err: any = new Error(
				`Not enough stock for ${product.name} (${variant.optionLabel}). Available: ${available}`
			)
			err.statusCode = 409
			throw err
		}

		const options: any = {
			arrayFilters: [{ 'v._id': new Types.ObjectId(it.variantId) }],
		}

		if (session) {
			options.session = session
		}
		// variant.reservedQty ni yangilaymiz (embedded array)
		await ProductModel.updateOne(
			{ _id: product._id },
			{ $inc: { 'variants.$[v].reservedQty': it.qty } },
			options
		)
	}
}

async function finalizeStockAfterPayment(
	session: mongoose.ClientSession | null,
	items: any[]
) {
	for (const it of items) {
		const options: any = {
			arrayFilters: [{ 'v._id': new Types.ObjectId(it.variantId) }],
		}

		if (session) {
			options.session = session
		}
		await ProductModel.updateOne(
			{ _id: it.productId },
			{
				// sold: stock kamayadi
				$inc: {
					'variants.$[v].stockQty': -it.qty,
					'variants.$[v].reservedQty': -it.qty,
				},
			},
			options
		)
	}
}

async function releaseReservedStock(
	session: mongoose.ClientSession | null,
	items: any[]
) {
	for (const it of items) {
		const options: any = {
			arrayFilters: [{ 'v._id': new Types.ObjectId(it.variantId) }],
		}
		if (session) {
			options.session = session
		}
		await ProductModel.updateOne(
			{ _id: it.productId },
			{ $inc: { 'variants.$[v].reservedQty': -it.qty } },
			options
		)
	}
}

export async function checkout(userId: string, input: any) {
	// ✅ Checkout faqat login user uchun (guest checkout keyin qo'shish mumkin)
	const cart = await CartModel.findOne({ userId }).lean()
	if (!cart || !cart.items || cart.items.length === 0) {
		const err: any = new Error('Cart is empty')
		err.statusCode = 400
		throw err
	}

	const addressSnapshot = await resolveAddressSnapshot(userId, input)
	const shippingFee = input.shippingMethod?.fee ?? 0
	const shipment = {
		methodName: input.shippingMethod?.methodName ?? 'standard',
		fee: shippingFee,
		status: 'ready' as const,
	}

	// Cart itemlaridan order item snapshot tayyorlaymiz
	const items = cart.items.map((it: any) => ({
		productId: it.productId,
		variantId: it.variantId,
		productNameSnapshot: it.productNameSnapshot,
		variantLabelSnapshot: it.variantLabelSnapshot,
		skuSnapshot: it.skuSnapshot ?? 'N/A', // cartda skuSnapshot yo'q bo'lishi mumkin (xohlasang cartga ham qo'sh)
		imageUrlSnapshot: it.imageUrlSnapshot,
		unitPriceSnapshot: it.unitPriceSnapshot,
		qty: it.qty,
		lineTotal: it.qty * it.unitPriceSnapshot,
	}))

	const subtotal = items.reduce((s: number, it: any) => s + it.lineTotal, 0)
	const discountTotal = 0 // coupon keyin (optional)
	const taxTotal = 0
	const grandTotal = subtotal - discountTotal + shippingFee + taxTotal

	const paymentProvider = input.paymentProvider ?? 'mock'

	// Transaction: reserve stock + order create + cart clear
	let session: mongoose.ClientSession | null = null

	try {
		// session start (replica set bo'lsa transaction ishlaydi)
		session = await mongoose.startSession()

		const run = async () => {
			const createOptions: any = {}
			if (session) createOptions.session = session
			await reserveStock(session, items)

			const orderNo = makeOrderNo()

			const order = await OrderModel.create(
				[
					{
						orderNo,
						userId,
						status: 'pending',
						currency: 'KRW',
						items,
						pricing: {
							subtotal,
							discountTotal,
							shippingFee,
							taxTotal,
							grandTotal,
						},
						payment: {
							provider: paymentProvider,
							status: 'pending',
							amount: grandTotal,
						},
						shipment,
						addressSnapshot,
					},
				],
				createOptions
			)

			// Cartni bo'shatamiz (orderga o'tdi)
			const cartUpdateOptions: any = {}
			if (session) cartUpdateOptions.session = session
			await CartModel.updateOne(
				{ userId },
				{ $set: { items: [] } },
				cartUpdateOptions
			)

			return order[0]
		}

		// transaction try
		let created: any
		try {
			await session.withTransaction(async () => {
				created = await run()
			})
		} catch {
			// fallback (transaction yo'q environment uchun)
			created = await run()
		}

		return {
			orderId: created._id.toString(),
			orderNo: created.orderNo,
			status: created.status,
			amount: created.pricing.grandTotal,
			paymentStatus: created.payment.status,
		}
	} finally {
		if (session) session.endSession().catch(() => {})
	}
}

export async function pay(
	userId: string,
	orderId: string,
	input: { success: boolean }
) {
	const order = await OrderModel.findOne({ _id: orderId, userId })
	if (!order) {
		const err: any = new Error('Order not found')
		err.statusCode = 404
		throw err
	}

	if (order.status !== 'pending') {
		const err: any = new Error(`Order is not payable (status: ${order.status})`)
		err.statusCode = 400
		throw err
	}

	let session: mongoose.ClientSession | null = null

	try {
		session = await mongoose.startSession()

		const run = async () => {
			if (!input.success) {
				// payment failed -> reserve release + order failed/cancelled
				await releaseReservedStock(session, order.items)

				order.status = 'cancelled'
				order.payment.status = 'failed'
				await order.save({ session: session })

				return { status: order.status, paymentStatus: order.payment.status }
			}

			// payment success -> finalize stock
			await finalizeStockAfterPayment(session, order.items)

			order.status = 'paid'
			order.payment.status = 'paid'
			order.payment.paidAt = new Date()
			order.payment.transactionId = `MOCK-${crypto
				.randomBytes(6)
				.toString('hex')}`

			await order.save({ session: session })

			return { status: order.status, paymentStatus: order.payment.status }
		}

		let result: any
		try {
			await session.withTransaction(async () => {
				result = await run()
			})
		} catch {
			result = await run()
		}

		return result
	} finally {
		if (session) session.endSession().catch(() => {})
	}
}

export async function cancel(userId: string, orderId: string) {
	const order = await OrderModel.findOne({ _id: orderId, userId })
	if (!order) {
		const err: any = new Error('Order not found')
		err.statusCode = 404
		throw err
	}

	if (order.status !== 'pending') {
		const err: any = new Error('Only pending orders can be cancelled')
		err.statusCode = 400
		throw err
	}

	let session: mongoose.ClientSession | null = null

	try {
		session = await mongoose.startSession()

		const run = async () => {
			await releaseReservedStock(session, order.items)

			order.status = 'cancelled'
			await order.save({ session: session })

			return { status: order.status }
		}

		let result: any
		try {
			await session.withTransaction(async () => {
				result = await run()
			})
		} catch {
			result = await run()
		}

		return result
	} finally {
		if (session) session.endSession().catch(() => {})
	}
}

export async function listMyOrders(userId: string, page = 1, limit = 10) {
	const safePage = Math.max(1, page)
	const safeLimit = Math.min(50, Math.max(1, limit))
	const skip = (safePage - 1) * safeLimit

	const [items, total] = await Promise.all([
		OrderModel.find({ userId })
			.sort({ createdAt: -1 })
			.skip(skip)
			.limit(safeLimit)
			.lean(),
		OrderModel.countDocuments({ userId }),
	])

	return {
		items,
		pagination: {
			page: safePage,
			limit: safeLimit,
			total,
			totalPages: Math.ceil(total / safeLimit),
		},
	}
}

export async function getMyOrderDetail(userId: string, orderNo: string) {
	const order = await OrderModel.findOne({ userId, orderNo }).lean()
	if (!order) {
		const err: any = new Error('Order not found')
		err.statusCode = 404
		throw err
	}
	return order
}
