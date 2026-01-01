import type { NextFunction, Request, Response } from 'express'
import { ZodError } from 'zod'

// export function errorMiddleware(
// 	err: any,
// 	_req: Request,
// 	res: Response,
// 	_next: NextFunction
// ) {
// 	const status = err.statusCode ?? 500
// 	const message = err.message ?? 'Internal Server Error'

// 	if (process.env.NODE_ENV !== 'production') {
// 		console.error(err)
// 	}

// 	res.status(status).json({
// 		success: false,
// 		message,
// 	})
// }

export function errorMiddleware(
	err: any,
	_req: Request,
	res: Response,
	_next: NextFunction
) {
	// Zod validation errorlarni readable qilib beramiz
	if (err instanceof ZodError) {
		return res.status(400).json({
			success: false,
			message: 'Validation error',
			errors: err.issues.map(i => ({
				path: i.path.join('.'),
				message: i.message,
			})),
		})
	}

	const status = err.statusCode ?? 500
	const message = err.message ?? 'Internal Server Error'

	if (process.env.NODE_ENV !== 'production') {
		console.error(err)
	}

	res.status(status).json({ success: false, message })
}
