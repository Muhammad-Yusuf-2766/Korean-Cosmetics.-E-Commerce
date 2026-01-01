import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import env from '../config/env.js'

// Express Request type’ga user qo'shamiz
export interface AuthRequest extends Request {
	user?: { userId: string; role: string } | undefined
}

export function requireAuth(
	req: AuthRequest,
	_res: Response,
	next: NextFunction
) {
	const authHeader = req.headers.authorization

	// Frontend tokenni: Authorization: Bearer <token> ko'rinishida yuboradi
	const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null

	if (!token) {
		const err: any = new Error('Unauthorized')
		err.statusCode = 401
		throw err
	}

	try {
		const payload = jwt.verify(token, env.jwtAccessSecret) as {
			userId: string
			role: string
		}
		req.user = { userId: payload.userId, role: payload.role }
		next()
	} catch {
		const err: any = new Error('Invalid or expired token')
		err.statusCode = 401
		throw err
	}
}

// Token bo‘lsa req.user ni set qiladi, bo‘lmasa next() qiladi
export function optionalAuth(
	req: AuthRequest,
	_res: Response,
	next: NextFunction
) {
	const authHeader = req.headers.authorization
	const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null

	if (!token) return next()

	try {
		const payload = jwt.verify(token, env.jwtAccessSecret) as {
			userId: string
			role: string
		}
		req.user = { userId: payload.userId, role: payload.role }
	} catch {
		// token noto‘g‘ri bo‘lsa ham cart guest sifatida ishlayveradi
		req.user = undefined
	}

	next()
}
