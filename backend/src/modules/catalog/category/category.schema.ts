import { z } from 'zod'

export const categoryCreateSchema = z.object({
	name: z.string().min(2),
	slug: z.string().min(2),
	parentId: z.string().nullable().optional(),
	isActive: z.boolean().optional(),
})

export const categoryUpdateSchema = categoryCreateSchema.partial()
