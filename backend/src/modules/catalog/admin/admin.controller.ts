import type { Response } from 'express'
import type { AuthRequest } from '../../../middlewares/auth.middleware.js'
import { asyncHandler } from '../../../utils/asyncHandler.js'
import {
	adminListOrdersSchema,
	adminUpdateShipmentSchema,
	adminUpdateStatusSchema,
} from './admin.schema.js'
import * as service from './admin.service.js'

export const list = asyncHandler(async (req: AuthRequest, res: Response) => {
	const query = adminListOrdersSchema.parse(req.query)
	const result = await service.adminListOrders(query)
	res.json({ success: true, ...result })
})

export const detail = asyncHandler(async (req: AuthRequest, res: Response) => {
	if (!req.params.orderId) {
		const err: any = new Error('orderId is required')
		err.statusCode = 400
		throw err
	}
	const orderId = req.params.orderId
	const order = await service.adminGetOrder(orderId)
	res.json({ success: true, order })
})

export const updateStatus = asyncHandler(
	async (req: AuthRequest, res: Response) => {
		const data = adminUpdateStatusSchema.parse(req.body)
		if (!req.params.orderId) {
			const err: any = new Error('orderId is required')
			err.statusCode = 400
			throw err
		}
		const orderId = req.params.orderId
		const result = await service.adminUpdateOrderStatus(
			orderId,
			data.status,
			data.note
		)
		res.json({ success: true, ...result })
	}
)

export const updateShipment = asyncHandler(
	async (req: AuthRequest, res: Response) => {
		const data = adminUpdateShipmentSchema.parse(req.body)
		if (!req.params.orderId) {
			const err: any = new Error('orderId is required')
			err.statusCode = 400
			throw err
		}
		const orderId = req.params.orderId
		const result = await service.adminUpdateShipment(orderId, data)
		res.json({ success: true, ...result })
	}
)
