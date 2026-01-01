import { z } from 'zod'

const productImageZ = z.object({
	url: z.string().url(),
	alt: z.string().optional(),
	sortOrder: z.number().int().optional(),
})

const productVariantZ = z.object({
	sku: z.string().min(2),
	optionLabel: z.string().min(1),
	sizeValue: z.number().optional(),
	sizeUnit: z.enum(['ml', 'g', 'pcs']).optional(),
	price: z.number().nonnegative(),
	compareAtPrice: z.number().optional(),
	stockQty: z.number().int().nonnegative().optional(),
	isActive: z.boolean().optional(),
})

const productIngredientZ = z.object({
	ingredientId: z.string().min(1),
	isKey: z.boolean().optional(),
	note: z.string().optional(),
})

const productConcernZ = z.object({
	concernId: z.string().min(1),
	strength: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
})

export const productCreateSchema = z.object({
	name: z.string().min(2),
	slug: z.string().min(2),
	brandId: z.string().min(1),
	categoryId: z.string().min(1),

	shortDescription: z.string().optional(),
	description: z.string().optional(),
	howToUse: z.string().optional(),
	tags: z.array(z.string()).optional(),

	images: z.array(productImageZ).optional(),
	variants: z
		.array(productVariantZ)
		.min(1, 'Kamida 1 ta variant bo‘lishi kerak'),

	ingredients: z.array(productIngredientZ).optional(),
	concerns: z.array(productConcernZ).optional(),
	suitableSkinTypes: z
		.array(z.enum(['oily', 'dry', 'combination', 'sensitive']))
		.optional(),

	status: z.enum(['active', 'draft', 'archived']).optional(),
})

export const productUpdateSchema = productCreateSchema.partial()
