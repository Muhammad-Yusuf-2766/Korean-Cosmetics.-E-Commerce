import { z } from 'zod'

export const createReviewSchema = z.object({
	productId: z.string().min(1),
	rating: z.number().int().min(1).max(5),
	title: z.string().max(80).optional(),
	content: z.string().min(10).max(2000),
	images: z.array(z.string().url()).max(6).optional(),
})

export const listReviewsSchema = z.object({
	page: z.coerce.number().int().min(1).default(1),
	limit: z.coerce.number().int().min(1).max(50).default(10),
})

export const hideReviewSchema = z.object({
	isHidden: z.boolean(),
})
