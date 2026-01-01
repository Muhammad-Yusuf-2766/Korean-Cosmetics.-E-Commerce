import type { Request, Response } from 'express'
import type { AuthRequest } from '../../middlewares/auth.middleware.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import { UserModel } from '../users/user.model.js'
import { loginSchema, registerSchema } from './auth.schema.js'
import * as authService from './auth.service.js'

export const register = asyncHandler(async (req: Request, res: Response) => {
	// Zod parse => valid bo'lmasa throw qiladi (error middleware ushlaydi)
	const data = registerSchema.parse(req.body)

	const result = await authService.register(data)
	res.status(201).json({ success: true, ...result })
})

export const login = asyncHandler(async (req: Request, res: Response) => {
	const data = loginSchema.parse(req.body)

	const result = await authService.login(data)
	res.json({ success: true, ...result })
})

export const me = asyncHandler(async (req: AuthRequest, res: Response) => {
	const userId = req.user!.userId
	console.log('ME userId:', userId)

	// passwordHash select:false bo‘lgani uchun xavfsiz
	const user = await UserModel.findById(userId).exec()
	if (!user) {
		const err: any = new Error('User not found')
		err.statusCode = 404
		throw err
	}

	res.json({
		success: true,
		user: {
			id: user._id.toString(),
			email: user.email,
			name: user.name,
			role: user.role,
			status: user.status,
			profile: user.profile ?? null,
		},
	})
})
