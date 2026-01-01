import type { Request, Response } from 'express'
import { asyncHandler } from '../../../utils/asyncHandler.js'
import { productCreateSchema, productUpdateSchema } from './product.schema.js'
import * as service from './product.service.js'

export const create = asyncHandler(async (req: Request, res: Response) => {
	const data = productCreateSchema.parse(req.body)
	const doc = await service.createProduct(data)
	res.status(201).json({ success: true, product: doc })
})

export const publicList = asyncHandler(async (req: Request, res: Response) => {
	const result = await service.listProducts(req.query)
	res.json({ success: true, ...result })
})

export const publicDetail = asyncHandler(
	async (req: Request, res: Response) => {
		if (!req.params.slug) {
			const err: any = new Error('Slug is required')
			err.statusCode = 400
			throw err
		}
		const slug = String(req.params.slug)
		const doc = await service.getProductBySlug(slug)
		res.json({ success: true, product: doc })
	}
)

export const update = asyncHandler(async (req: Request, res: Response) => {
	const data = productUpdateSchema.parse(req.body)
	if (!req.params.id) {
		const err: any = new Error('Product ID is required')
		err.statusCode = 400
		throw err
	}
	const id = String(req.params.id)
	const doc = await service.updateProduct(id, data)
	res.json({ success: true, product: doc })
})

export const remove = asyncHandler(async (req: Request, res: Response) => {
	if (!req.params.id) {
		const err: any = new Error('Product ID is required')
		err.statusCode = 400
		throw err
	}
	const id = String(req.params.id)
	await service.deleteProduct(id)
	res.json({ success: true })
})
