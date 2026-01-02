import { Types } from 'mongoose'
import { ProductModel } from '../catalog/product/product.model.js'
import { OrderModel } from '../orders/order.model.js'
import { ReviewModel } from './review.model.js'

/**
 * Product ratingni qayta hisoblaymiz:
 * - faqat isHidden=false bo'lgan reviewlar hisoblanadi
 */
async function recalcProductRating(productId: string) {
	const pid = new Types.ObjectId(productId)

	const agg = await ReviewModel.aggregate([
		{ $match: { productId: pid, isHidden: false } },
		{
			$group: {
				_id: '$productId',
				avg: { $avg: '$rating' },
				count: { $sum: 1 },
			},
		},
	])

	const ratingAvg = agg.length ? Number(agg[0].avg.toFixed(2)) : 0
	const reviewCount = agg.length ? agg[0].count : 0

	await ProductModel.updateOne(
		{ _id: pid },
		{ $set: { ratingAvg, reviewCount } }
	)
}

async function ensureVerifiedPurchase(userId: string, productId: string) {
	if (!Types.ObjectId.isValid(productId)) {
		const err: any = new Error('Invalid productId')
		err.statusCode = 400
		throw err
	}

	// ✅ user shu productni sotib olgan bo‘lishi kerak.
	// status shartini xohlaganingga qarab o‘zgartir:
	// - 'paid' yetarli
	// - yoki 'delivered' yanada to'g'ri
	console.log('userId:', userId, 'productId:', productId)
	const order = await OrderModel.findOne({
		userId,
		status: { $in: ['paid', 'delivered', 'shipped', 'processing'] },
		'items.productId': new Types.ObjectId(productId),
	})
		.sort({ createdAt: -1 })
		.lean()

	if (!order) {
		const err: any = new Error(
			'You can review only after purchasing this product'
		)
		err.statusCode = 403
		throw err
	}

	return order._id.toString()
}

export async function createReview(userId: string, input: any) {
	// 1) verified purchase tekshiramiz
	const orderId = await ensureVerifiedPurchase(userId, input.productId)

	// 2) review create (unique index => duplicate bo'lsa error beradi)
	try {
		const created = await ReviewModel.create({
			userId,
			productId: input.productId,
			orderId,
			rating: input.rating,
			title: input.title,
			content: input.content,
			images: input.images ?? [],
			isHidden: false,
		})

		// 3) product rating update
		await recalcProductRating(input.productId)

		return created
	} catch (e: any) {
		// Duplicate key (userId+productId unique)
		if (e?.code === 11000) {
			const err: any = new Error('You already reviewed this product')
			err.statusCode = 409
			throw err
		}
		throw e
	}
}

export async function listProductReviews(
	productId: string,
	page: number,
	limit: number
) {
	if (!Types.ObjectId.isValid(productId)) {
		const err: any = new Error('Invalid productId')
		err.statusCode = 400
		throw err
	}

	const skip = (page - 1) * limit

	const filter = { productId: new Types.ObjectId(productId), isHidden: false }

	const [items, total] = await Promise.all([
		ReviewModel.find(filter)
			.sort({ createdAt: -1 })
			.skip(skip)
			.limit(limit)
			.populate('userId', 'name') // reviewer name chiqarish uchun
			.lean(),
		ReviewModel.countDocuments(filter),
	])

	return {
		items: items.map((r: any) => ({
			id: r._id.toString(),
			rating: r.rating,
			title: r.title ?? null,
			content: r.content,
			images: r.images ?? [],
			createdAt: r.createdAt,
			user: {
				id: r.userId?._id?.toString?.() ?? null,
				name: r.userId?.name ?? 'Unknown',
			},
		})),
		pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
	}
}

export async function deleteReview(
	userId: string,
	role: string,
	reviewId: string
) {
	if (!Types.ObjectId.isValid(reviewId)) {
		const err: any = new Error('Invalid reviewId')
		err.statusCode = 400
		throw err
	}

	const review = await ReviewModel.findById(reviewId)
	if (!review) {
		const err: any = new Error('Review not found')
		err.statusCode = 404
		throw err
	}

	// ✅ Admin/manager ham o‘chira olsin
	const isOwner = review.userId.toString() === userId
	const isAdmin = ['admin', 'manager'].includes(role)

	if (!isOwner && !isAdmin) {
		const err: any = new Error('Forbidden')
		err.statusCode = 403
		throw err
	}

	const productId = review.productId.toString()
	await review.deleteOne()

	await recalcProductRating(productId)
	return true
}

export async function setHidden(reviewId: string, isHidden: boolean) {
	const review = await ReviewModel.findByIdAndUpdate(
		reviewId,
		{ isHidden },
		{ new: true }
	)
	if (!review) {
		const err: any = new Error('Review not found')
		err.statusCode = 404
		throw err
	}

	await recalcProductRating(review.productId.toString())
	return review
}
