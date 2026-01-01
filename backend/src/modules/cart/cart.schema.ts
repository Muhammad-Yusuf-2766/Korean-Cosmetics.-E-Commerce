import { z } from 'zod'

export const addItemSchema = z.object({
	productId: z.string().min(1),
	variantId: z.string().min(1),
	qty: z.number().int().min(1).max(50).default(1),
})

export const updateQtySchema = z.object({
	qty: z.number().int().min(1).max(50),
})
