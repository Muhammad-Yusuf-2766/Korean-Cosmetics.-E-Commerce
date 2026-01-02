import { z } from 'zod'

const addressSnapshotZ = z.object({
	receiverName: z.string().min(2),
	phone: z.string().min(6),
	country: z.string().min(2),
	city: z.string().min(1),
	state: z.string().optional(),
	zipcode: z.string().min(3),
	address1: z.string().min(3),
	address2: z.string().optional(),
})

export const checkoutSchema = z.object({
	// Ikki yo'l: addressId yubor, yoki to'g'ridan-to'g'ri address yubor
	addressId: z.string().optional(),
	address: addressSnapshotZ.optional(),

	shippingMethod: z
		.object({
			methodName: z.string().default('standard'),
			fee: z.number().nonnegative().default(0),
		})
		.optional(),

	couponCode: z.string().optional(), // hozircha optional (MVP)
	paymentProvider: z.enum(['mock', 'stripe', 'kakao', 'naverpay']).optional(),
})

export const paySchema = z.object({
	// mock payment uchun minimal
	success: z.boolean().default(true),
})
