import { Types } from 'mongoose'
import { OrderModel } from '../../orders/order.model.js'

/**
 * Status transition qoidalari (MVP):
 * - pending -> cancelled
 * - pending -> paid (real paymentda avtomat bo'ladi, admin qo'lda ham mumkin)
 * - paid -> processing -> shipped -> delivered
 * - paid/processing/shipped -> refunded (refund logikani keyin kuchaytiramiz)
 *
 * Comment: bu joy business rules. Hozir minimal qoida, keyin qat'iylashtirasan.
 */
function assertAllowedTransition(current: string, next: string) {
	const allowed: Record<string, string[]> = {
		pending: ['paid', 'cancelled'],
		paid: ['processing', 'refunded'],
		processing: ['shipped', 'refunded'],
		shipped: ['delivered', 'refunded'],
		delivered: ['refunded'],
		cancelled: [],
		refunded: [],
	}

	if (!allowed[current]?.includes(next)) {
		const err: any = new Error(
			`Invalid status transition: ${current} -> ${next}`
		)
		err.statusCode = 400
		throw err
	}
}

export async function adminListOrders(query: {
	page: number
	limit: number
	status?: string | undefined
	q?: string | undefined
}) {
	const filter: any = {}

	if (query.status) filter.status = query.status

	// q bo'lsa orderNo bo'yicha qidiramiz (MVP).
	// Keyinroq user email/name bo'yicha ham join qilib search qo'shsa bo'ladi.
	if (query.q) {
		filter.orderNo = { $regex: query.q, $options: 'i' }
	}

	const page = query.page
	const limit = query.limit
	const skip = (page - 1) * limit

	const [items, total] = await Promise.all([
		OrderModel.find(filter)
			.sort({ createdAt: -1 })
			.skip(skip)
			.limit(limit)
			// userId populate: admin panelda kim buyurtma qilganini ko'rish uchun
			.populate('userId', 'email name')
			.lean(),
		OrderModel.countDocuments(filter),
	])

	return {
		items: items.map((o: any) => ({
			id: o._id.toString(),
			orderNo: o.orderNo,
			status: o.status,
			createdAt: o.createdAt,
			user: {
				id: o.userId?._id?.toString?.() ?? null,
				email: o.userId?.email ?? null,
				name: o.userId?.name ?? null,
			},
			pricing: o.pricing,
			payment: {
				provider: o.payment?.provider,
				status: o.payment?.status,
				amount: o.payment?.amount,
				paidAt: o.payment?.paidAt ?? null,
			},
			shipment: o.shipment,
			itemCount: (o.items ?? []).reduce(
				(s: number, it: any) => s + (it.qty ?? 0),
				0
			),
		})),
		pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
	}
}

export async function adminGetOrder(orderId: string) {
	if (!Types.ObjectId.isValid(orderId)) {
		const err: any = new Error('Invalid orderId')
		err.statusCode = 400
		throw err
	}

	const order = await OrderModel.findById(orderId)
		.populate('userId', 'email name')
		.lean()
	if (!order) {
		const err: any = new Error('Order not found')
		err.statusCode = 404
		throw err
	}

	return order
}

export async function adminUpdateOrderStatus(
	orderId: string,
	nextStatus: string,
	note?: string
) {
	const order = await OrderModel.findById(orderId)
	if (!order) {
		const err: any = new Error('Order not found')
		err.statusCode = 404
		throw err
	}

	// status transition rule
	assertAllowedTransition(order.status, nextStatus)

	order.status = nextStatus as
		| 'pending'
		| 'paid'
		| 'refunded'
		| 'shipped'
		| 'delivered'
		| 'processing'
		| 'cancelled'

	// statusga qarab shipment timestampsni avtomatik qo'yib yuboramiz
	if (nextStatus === 'shipped') {
		order.shipment.status = 'shipped'
		order.shipment.shippedAt = order.shipment.shippedAt ?? new Date()
	}

	if (nextStatus === 'delivered') {
		order.shipment.status = 'delivered'
		order.shipment.deliveredAt = order.shipment.deliveredAt ?? new Date()
	}

	// note (admin memo) order note'ga append qilish (oddiy usul)
	if (note) {
		const existing = order.note ? `${order.note}\n` : ''
		order.note = `${existing}[ADMIN] ${new Date().toISOString()} - ${note}`
	}

	await order.save()

	return {
		id: order._id.toString(),
		status: order.status,
		shipment: order.shipment,
		note: order.note ?? null,
	}
}

export async function adminUpdateShipment(orderId: string, patch: any) {
	const order = await OrderModel.findById(orderId)
	if (!order) {
		const err: any = new Error('Order not found')
		err.statusCode = 404
		throw err
	}

	// shipment patch
	if (patch.methodName !== undefined)
		order.shipment.methodName = patch.methodName
	if (patch.fee !== undefined) order.shipment.fee = patch.fee

	if (patch.carrier !== undefined) order.shipment.carrier = patch.carrier
	if (patch.trackingNo !== undefined)
		order.shipment.trackingNo = patch.trackingNo

	if (patch.status !== undefined) {
		order.shipment.status = patch.status

		// shipment status bo'yicha order statusga ham moslashtirish (MVP)
		if (
			patch.status === 'shipped' &&
			['paid', 'processing'].includes(order.status)
		) {
			order.status = 'shipped'
			order.shipment.shippedAt = order.shipment.shippedAt ?? new Date()
		}
		if (patch.status === 'delivered' && order.status === 'shipped') {
			order.status = 'delivered'
			order.shipment.deliveredAt = order.shipment.deliveredAt ?? new Date()
		}
	}

	if (patch.shippedAt !== undefined) order.shipment.shippedAt = patch.shippedAt
	if (patch.deliveredAt !== undefined)
		order.shipment.deliveredAt = patch.deliveredAt

	await order.save()

	return {
		id: order._id.toString(),
		status: order.status,
		shipment: order.shipment,
	}
}
