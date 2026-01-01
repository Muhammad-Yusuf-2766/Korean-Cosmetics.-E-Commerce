import { ProductModel } from './product.model.js'

export async function createProduct(input: any) {
	return ProductModel.create(input)
}

export async function getProductBySlug(slug: string) {
	const doc = await ProductModel.findOne({ slug, status: 'active' }).lean()
	if (!doc) {
		const err: any = new Error('Product not found')
		err.statusCode = 404
		throw err
	}
	return doc
}

/**
 * Public list endpoint uchun filter/sort/pagination:
 * - brandId
 * - categoryId
 * - concernId
 * - ingredientId
 * - skinType
 * - price min/max
 * - search (name)
 */
export async function listProducts(query: any) {
	const filter: any = { status: 'active' }

	if (query.brandId) filter.brandId = query.brandId
	if (query.categoryId) filter.categoryId = query.categoryId

	if (query.concernId) filter['concerns.concernId'] = query.concernId
	if (query.ingredientId)
		filter['ingredients.ingredientId'] = query.ingredientId

	if (query.skinType) filter.suitableSkinTypes = query.skinType

	// price filter variantlar ichida bo'lgani uchun multikey range ishlaydi
	if (query.minPrice || query.maxPrice) {
		filter['variants.price'] = {}
		if (query.minPrice) filter['variants.price'].$gte = Number(query.minPrice)
		if (query.maxPrice) filter['variants.price'].$lte = Number(query.maxPrice)
	}

	// simple search (MVP). Keyinroq text index + $text qilamiz.
	if (query.search) {
		filter.name = { $regex: String(query.search), $options: 'i' }
	}

	// pagination
	const page = Math.max(1, Number(query.page ?? 1))
	const limit = Math.min(50, Math.max(1, Number(query.limit ?? 12)))
	const skip = (page - 1) * limit

	// sorting
	const sortKey = String(query.sort ?? 'new')
	let sort: any = { createdAt: -1 }
	if (sortKey === 'priceAsc') sort = { 'variants.price': 1 }
	if (sortKey === 'priceDesc') sort = { 'variants.price': -1 }
	if (sortKey === 'rating') sort = { ratingAvg: -1, reviewCount: -1 }

	const [items, total] = await Promise.all([
		ProductModel.find(filter).sort(sort).skip(skip).limit(limit).lean(),
		ProductModel.countDocuments(filter),
	])

	return {
		items,
		pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
	}
}

/** Admin update */
export async function updateProduct(id: string, input: any) {
	const doc = await ProductModel.findByIdAndUpdate(id, input, { new: true })
	if (!doc) {
		const err: any = new Error('Product not found')
		err.statusCode = 404
		throw err
	}
	return doc
}

export async function deleteProduct(id: string) {
	const doc = await ProductModel.findByIdAndDelete(id)
	if (!doc) {
		const err: any = new Error('Product not found')
		err.statusCode = 404
		throw err
	}
	return true
}
