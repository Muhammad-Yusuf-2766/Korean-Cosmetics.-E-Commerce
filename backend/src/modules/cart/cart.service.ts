import { Types } from 'mongoose'
import { ProductModel } from '../catalog/product/product.model.js'
import { CartModel } from './cart.model.js'

type Owner =
	| { kind: 'user'; userId: string }
	| { kind: 'guest'; guestId: string }

// Cartni DTO ko‘rinishida qaytaramiz (frontend uchun qulay)
function toCartDTO(cart: any) {
	const items = cart.items ?? []
	const itemCount = items.reduce((sum: number, it: any) => sum + it.qty, 0)
	const subtotal = items.reduce(
		(sum: number, it: any) => sum + it.qty * it.unitPriceSnapshot,
		0
	)

	return {
		id: cart._id.toString(),
		owner: cart.userId
			? { kind: 'user', userId: cart.userId.toString() }
			: { kind: 'guest', guestId: cart.guestId },
		items: items.map((it: any) => ({
			id: it._id.toString(),
			productId: it.productId.toString(),
			variantId: it.variantId.toString(),
			qty: it.qty,
			unitPrice: it.unitPriceSnapshot,
			productName: it.productNameSnapshot,
			variantLabel: it.variantLabelSnapshot,
			imageUrl: it.imageUrlSnapshot ?? null,
			lineTotal: it.qty * it.unitPriceSnapshot,
		})),
		summary: { itemCount, subtotal },
		updatedAt: cart.updatedAt,
	}
}

export async function getOrCreateCart(owner: Owner) {
	const filter =
		owner.kind === 'user'
			? { userId: owner.userId }
			: { guestId: owner.guestId }

	// upsert: cart bo'lmasa yaratadi
	const cart = await CartModel.findOneAndUpdate(
		filter,
		{ $setOnInsert: { ...filter, items: [] } },
		{ new: true, upsert: true }
	)

	return toCartDTO(cart)
}

/**
 * Product ichida variant embedded bo'lgani uchun:
 * - ProductModel.findById => variants ichidan variantni topamiz
 * (MVP uchun juda normal)
 */
async function getVariantSnapshot(productId: string, variantId: string) {
	if (
		!Types.ObjectId.isValid(productId) ||
		!Types.ObjectId.isValid(variantId)
	) {
		const err: any = new Error('Invalid productId or variantId')
		err.statusCode = 400
		throw err
	}

	const product = await ProductModel.findById(productId).lean()
	if (!product || product.status !== 'active') {
		const err: any = new Error('Product not found')
		err.statusCode = 404
		throw err
	}

	const variant = (product.variants ?? []).find(
		(v: any) => v._id.toString() === variantId
	)
	if (!variant || variant.isActive === false) {
		const err: any = new Error('Variant not found')
		err.statusCode = 404
		throw err
	}

	// stock tekshirish (checkoutda yana qattiqroq tekshiramiz)
	const available = (variant.stockQty ?? 0) - (variant.reservedQty ?? 0)
	if (available <= 0) {
		const err: any = new Error('Out of stock')
		err.statusCode = 409
		throw err
	}

	const imageUrl = (product.images?.[0]?.url as string | undefined) ?? undefined

	return {
		unitPrice: variant.price,
		productName: product.name,
		variantLabel: variant.optionLabel,
		imageUrl,
		available,
	}
}

export async function addItem(
	owner: Owner,
	input: { productId: string; variantId: string; qty: number }
) {
	const filter =
		owner.kind === 'user'
			? { userId: owner.userId }
			: { guestId: owner.guestId }

	const snap = await getVariantSnapshot(input.productId, input.variantId)

	// qty stockdan oshib ketmasin (MVP)
	if (input.qty > snap.available) {
		const err: any = new Error(`Not enough stock. Available: ${snap.available}`)
		err.statusCode = 409
		throw err
	}

	const cart = await CartModel.findOne(filter)
	const cartDoc = cart ?? (await CartModel.create({ ...filter, items: [] }))

	// Agar item cartda bor bo'lsa qty oshiramiz
	const existing = cartDoc.items.find(
		(it: any) =>
			it.productId.toString() === input.productId &&
			it.variantId.toString() === input.variantId
	)

	if (existing) {
		const newQty = existing.qty + input.qty
		if (newQty > snap.available) {
			const err: any = new Error(
				`Not enough stock. Available: ${snap.available}`
			)
			err.statusCode = 409
			throw err
		}

		existing.qty = newQty

		// Narx o'zgargan bo'lsa ham snapshotni yangilash/yangilamaslik — biznes qaror.
		// Ko'p shoplarda: cartga qo'shilgandagi narx saqlanadi.
		// Ammo K-beauty demo uchun: yangilab qo'yamiz desang, shu yerda update qil.
		existing.unitPriceSnapshot = snap.unitPrice

		existing.productNameSnapshot = snap.productName
		existing.variantLabelSnapshot = snap.variantLabel
		existing.imageUrlSnapshot = snap.imageUrl
	} else {
		cartDoc.items.push({
			productId: input.productId,
			variantId: input.variantId,
			qty: input.qty,
			unitPriceSnapshot: snap.unitPrice,
			productNameSnapshot: snap.productName,
			variantLabelSnapshot: snap.variantLabel,
			imageUrlSnapshot: snap.imageUrl,
		})
	}

	await cartDoc.save()
	return toCartDTO(cartDoc)
}

export async function updateItemQty(owner: Owner, itemId: string, qty: number) {
	const filter =
		owner.kind === 'user'
			? { userId: owner.userId }
			: { guestId: owner.guestId }

	const cart = await CartModel.findOne(filter)
	if (!cart) {
		const err: any = new Error('Cart not found')
		err.statusCode = 404
		throw err
	}

	const item = cart.items.id(itemId)
	if (!item) {
		const err: any = new Error('Cart item not found')
		err.statusCode = 404
		throw err
	}

	// Stockni yangidan tekshiramiz (variant snapshotni qayta olib)
	const snap = await getVariantSnapshot(
		item.productId.toString(),
		item.variantId.toString()
	)
	if (qty > snap.available) {
		const err: any = new Error(`Not enough stock. Available: ${snap.available}`)
		err.statusCode = 409
		throw err
	}

	item.qty = qty
	// xohlasang snapshotni refresh qil:
	item.unitPriceSnapshot = snap.unitPrice
	item.productNameSnapshot = snap.productName
	item.variantLabelSnapshot = snap.variantLabel
	item.imageUrlSnapshot = snap.imageUrl

	await cart.save()
	return toCartDTO(cart)
}

export async function removeItem(owner: Owner, itemId: string) {
	const filter =
		owner.kind === 'user'
			? { userId: owner.userId }
			: { guestId: owner.guestId }

	const cart = await CartModel.findOne(filter)
	if (!cart) {
		const err: any = new Error('Cart not found')
		err.statusCode = 404
		throw err
	}

	const item = cart.items.id(itemId)
	if (!item) {
		const err: any = new Error('Cart item not found')
		err.statusCode = 404
		throw err
	}

	item.deleteOne() // subdoc remove
	await cart.save()
	return toCartDTO(cart)
}

export async function clearCart(owner: Owner) {
	const filter =
		owner.kind === 'user'
			? { userId: owner.userId }
			: { guestId: owner.guestId }

	const cart = await CartModel.findOneAndUpdate(
		filter,
		{ $set: { items: [] } },
		{ new: true }
	)
	if (!cart) {
		// yo‘q bo‘lsa bo‘sh cart yaratib qaytaramiz
		return getOrCreateCart(owner)
	}
	return toCartDTO(cart)
}
