import { z } from 'zod'

// Register: minimal required
export const registerSchema = z.object({
	email: z.string().email(),
	password: z.string().min(8, 'Password kamida 8 ta belgidan iborat bo‘lsin'),
	name: z.string().min(2),
	phone: z.string().optional(),
})

// Login
export const loginSchema = z.object({
	email: z.string().email(),
	password: z.string().min(1),
})
