import type { Response } from 'express'
import type { AuthRequest } from '../../middlewares/auth.middleware.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import { checkoutSchema, paySchema } from './order.schema.js'
import * as service from './order.service.js'

export const checkout = asyncHandler(
	async (req: AuthRequest, res: Response) => {
		const userId = req.user!.userId
		const data = checkoutSchema.parse(req.body)

		const result = await service.checkout(userId, data)
		res.status(201).json({ success: true, ...result })
	}
)

export const pay = asyncHandler(async (req: AuthRequest, res: Response) => {
	const userId = req.user!.userId
	const data = paySchema.parse(req.body)

	if (!req.params.orderId) {
		const err: any = new Error('Order ID is required')
		err.statusCode = 400
		throw err
	}
	const orderId = req.params.orderId

	const result = await service.pay(userId, orderId, data)
	res.json({ success: true, ...result })
})

export const cancel = asyncHandler(async (req: AuthRequest, res: Response) => {
	const userId = req.user!.userId

	if (!req.params.orderId) {
		const err: any = new Error('Order ID is required')
		err.statusCode = 400
		throw err
	}
	const orderId = req.params.orderId
	const result = await service.cancel(userId, orderId)
	res.json({ success: true, ...result })
})

export const myOrders = asyncHandler(
	async (req: AuthRequest, res: Response) => {
		const userId = req.user!.userId
		const page = Number(req.query.page ?? 1)
		const limit = Number(req.query.limit ?? 10)

		const result = await service.listMyOrders(userId, page, limit)
		res.json({ success: true, ...result })
	}
)

export const myOrderDetail = asyncHandler(
	async (req: AuthRequest, res: Response) => {
		const userId = req.user!.userId
		const orderNo = String(req.params.orderNo)

		const order = await service.getMyOrderDetail(userId, orderNo)
		res.json({ success: true, order })
	}
)
