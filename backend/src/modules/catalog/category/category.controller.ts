import type { Request, Response } from 'express'
import { asyncHandler } from '../../../utils/asyncHandler.js'
import {
	categoryCreateSchema,
	categoryUpdateSchema,
} from './category.schema.js'
import * as service from './category.service.js'

export const create = asyncHandler(async (req: Request, res: Response) => {
	const data = categoryCreateSchema.parse(req.body)
	const doc = await service.createCategory(data)
	res.status(201).json({ success: true, category: doc })
})

export const list = asyncHandler(async (_req: Request, res: Response) => {
	const docs = await service.listCategories()
	res.json({ success: true, categories: docs })
})

export const update = asyncHandler(async (req: Request, res: Response) => {
	const data = categoryUpdateSchema.parse(req.body)
	if (!req.params.id) {
		const err: any = new Error('Category ID is required')
		err.statusCode = 400
		throw err
	}
	const id = req.params.id
	const doc = await service.updateCategory(id, data)
	res.json({ success: true, category: doc })
})

export const remove = asyncHandler(async (req: Request, res: Response) => {
	if (!req.params.id) {
		const err: any = new Error('Category ID is required')
		err.statusCode = 400
		throw err
	}
	const id = req.params.id
	await service.deleteCategory(id)
	res.json({ success: true })
})
