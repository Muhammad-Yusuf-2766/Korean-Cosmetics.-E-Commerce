import type { NextFunction, Response } from 'express'
import type { AuthRequest } from './auth.middleware.js'

// allowedRoles: masalan ['admin','manager']
export function requireRole(allowedRoles: string[]) {
	return (req: AuthRequest, _res: Response, next: NextFunction) => {
		const role = req.user?.role

		if (!role || !allowedRoles.includes(role)) {
			const err: any = new Error('Forbidden')
			err.statusCode = 403
			throw err
		}

		next()
	}
}
