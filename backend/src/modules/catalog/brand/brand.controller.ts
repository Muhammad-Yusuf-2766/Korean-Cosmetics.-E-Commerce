import type { Request, Response } from 'express'
import { asyncHandler } from '../../../utils/asyncHandler.js'
import { brandCreateSchema, brandUpdateSchema } from './brand.schema.js'
import * as service from './brand.service.js'

export const create = asyncHandler(async (req: Request, res: Response) => {
	const data = brandCreateSchema.parse(req.body)
	const doc = await service.createBrand(data)
	res.status(201).json({ success: true, brand: doc })
})

export const list = asyncHandler(async (req: Request, res: Response) => {
	const isActive =
		req.query.isActive === undefined ? undefined : req.query.isActive === 'true'

	const docs = await service.listBrands(isActive)
	res.json({ success: true, brands: docs })
})

export const update = asyncHandler(async (req: Request, res: Response) => {
	const data = brandUpdateSchema.parse(req.body)
	if (req.params.id === undefined) {
		const err: any = new Error('Brand ID is required')
		err.statusCode = 400
		throw err
	}
	const id = req.params.id
	const doc = await service.updateBrand(id, data)
	res.json({ success: true, brand: doc })
})

export const remove = asyncHandler(async (req: Request, res: Response) => {
	if (req.params.id === undefined) {
		const err: any = new Error('Brand ID is required')
		err.statusCode = 400
		throw err
	}
	const id = req.params.id
	await service.deleteBrand(id)
	res.json({ success: true })
})
