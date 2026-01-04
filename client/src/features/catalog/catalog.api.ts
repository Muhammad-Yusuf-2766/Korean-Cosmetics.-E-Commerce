import { apiFetch } from '@/lib/api'

export type ProductVariant = {
	_id: string
	sku: string
	optionLabel: string
	price: number
	compareAtPrice?: number
	stockQty: number
	reservedQty: number
	isActive: boolean
}

export type ProductImage = {
	_id?: string
	url: string
	alt?: string
	sortOrder?: number
}

export type Product = {
	description: string
	_id: string
	name: string
	slug: string
	brandId: string
	categoryId: string
	shortDescription?: string
	images: ProductImage[]
	variants: ProductVariant[]
	ratingAvg: number
	reviewCount: number
	suitableSkinTypes?: string[]
	createdAt: string
}

export type ProductListResponse = {
	success: true
	items: Product[]
	pagination: { page: number; limit: number; total: number; totalPages: number }
}

export async function listProducts(
	params: Record<string, string | number | undefined>
) {
	const qs = new URLSearchParams()
	Object.entries(params).forEach(([k, v]) => {
		if (v === undefined || v === '') return
		qs.set(k, String(v))
	})

	return apiFetch<ProductListResponse>(`/api/catalog/products?${qs.toString()}`)
}

export async function getProductDetail(slug: string) {
	return apiFetch<{ success: true; product: Product }>(
		`/api/catalog/products/${slug}`
	)
}
