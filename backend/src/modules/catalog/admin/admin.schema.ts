import { z } from 'zod'

export const adminListOrdersSchema = z.object({
	page: z.coerce.number().int().min(1).default(1),
	limit: z.coerce.number().int().min(1).max(50).default(20),

	// filterlar
	status: z
		.enum([
			'pending',
			'paid',
			'processing',
			'shipped',
			'delivered',
			'cancelled',
			'refunded',
		])
		.optional(),

	// orderNo bo'yicha qidirish (partial ham bo'ladi)
	q: z.string().max(50).optional(),
})

export const adminUpdateStatusSchema = z.object({
	status: z.enum([
		'pending',
		'paid',
		'processing',
		'shipped',
		'delivered',
		'cancelled',
		'refunded',
	]),
	note: z.string().max(500).optional(),
})

export const adminUpdateShipmentSchema = z.object({
	methodName: z.string().optional(),
	fee: z.number().nonnegative().optional(),

	carrier: z.string().optional(),
	trackingNo: z.string().optional(),

	// admin shipment statusini ham boshqara oladi
	status: z.enum(['ready', 'shipped', 'delivered', 'returned']).optional(),

	// ISO date string yoki null
	shippedAt: z.coerce.date().optional(),
	deliveredAt: z.coerce.date().optional(),
})
