import type { Response } from 'express'
import type { AuthRequest } from '../../middlewares/auth.middleware.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import {
	createReviewSchema,
	hideReviewSchema,
	listReviewsSchema,
} from './review.schema.js'
import * as service from './review.service.js'

export const create = asyncHandler(async (req: AuthRequest, res: Response) => {
	const userId = req.user!.userId
	const data = createReviewSchema.parse(req.body)

	const review = await service.createReview(userId, data)
	res.status(201).json({ success: true, review })
})

export const listByProduct = asyncHandler(
	async (req: AuthRequest, res: Response) => {
		const { page, limit } = listReviewsSchema.parse(req.query)

		if (!req.params.productId) {
			const err: any = new Error('ProductId is required')
			err.statusCode = 400
			throw err
		}
		const productId = req.params.productId
		const result = await service.listProductReviews(productId, page, limit)
		res.json({ success: true, ...result })
	}
)

export const remove = asyncHandler(async (req: AuthRequest, res: Response) => {
	const userId = req.user!.userId
	const role = req.user!.role

	if (!req.params.id) {
		const err: any = new Error('ReviewId is required')
		err.statusCode = 400
		throw err
	}
	const id = req.params.id
	await service.deleteReview(userId, role, id)
	res.json({ success: true })
})

// Admin/moderation (ixtiyoriy, lekin yaxshi)
export const hide = asyncHandler(async (req: AuthRequest, res: Response) => {
	const data = hideReviewSchema.parse(req.body)

	if (!req.params.id) {
		const err: any = new Error('ReviewId is required')
		err.statusCode = 400
		throw err
	}
	const id = req.params.id
	const review = await service.setHidden(id, data.isHidden)
	res.json({ success: true, review })
})
