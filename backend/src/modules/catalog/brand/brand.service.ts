import { BrandModel } from './brand.model.js'

export async function createBrand(input: any) {
	return BrandModel.create(input)
}

export async function listBrands(isActive?: boolean) {
	const filter: any = {}
	if (typeof isActive === 'boolean') filter.isActive = isActive
	return BrandModel.find(filter).sort({ name: 1 }).lean()
}

export async function updateBrand(id: string, input: any) {
	const doc = await BrandModel.findByIdAndUpdate(id, input, { new: true })
	if (!doc) {
		const err: any = new Error('Brand not found')
		err.statusCode = 404
		throw err
	}
	return doc
}

export async function deleteBrand(id: string) {
	const doc = await BrandModel.findByIdAndDelete(id)
	if (!doc) {
		const err: any = new Error('Brand not found')
		err.statusCode = 404
		throw err
	}
	return true
}
