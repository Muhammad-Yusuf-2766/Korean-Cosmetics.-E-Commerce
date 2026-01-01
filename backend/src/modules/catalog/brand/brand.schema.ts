import { z } from 'zod'

export const brandCreateSchema = z.object({
	name: z.string().min(2),
	slug: z.string().min(2),
	description: z.string().optional(),
	logoUrl: z.string().url().optional(),
	isActive: z.boolean().optional(),
})

export const brandUpdateSchema = brandCreateSchema.partial()
