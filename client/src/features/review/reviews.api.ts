import { apiFetch } from '@/lib/api'

export async function listReviews(productId: string, page = 1, limit = 10) {
	return apiFetch<{ success: true; items: any[]; pagination: any }>(
		`/api/reviews/product/${productId}?page=${page}&limit=${limit}`
	)
}

export async function createReview(input: {
	productId: string
	rating: number
	title?: string
	content: string
}) {
	return apiFetch<{ success: true; review: any }>(`/api/reviews`, {
		method: 'POST',
		auth: true,
		body: JSON.stringify(input),
	})
}
