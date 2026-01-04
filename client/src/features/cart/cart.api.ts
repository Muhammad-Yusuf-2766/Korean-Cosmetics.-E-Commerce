import { apiFetch } from '@/lib/api'

export type CartResponse = {
	success: true
	cart: {
		id: string
		items: Array<{
			id: string
			productId: string
			variantId: string
			qty: number
			unitPrice: number
			productName: string
			variantLabel: string
			imageUrl: string | null
			lineTotal: number
		}>
		summary: { itemCount: number; subtotal: number }
	}
}

export async function getCart() {
	// ✅ token bo'lsa user cartga o'tadi, bo'lmasa guest cart
	return apiFetch<CartResponse>('/api/cart', { auth: true })
}

export async function addToCart(input: {
	productId: string
	variantId: string
	qty: number
}) {
	return apiFetch<CartResponse>('/api/cart/items', {
		method: 'POST',
		auth: true, // ✅ MUHIM
		body: JSON.stringify(input),
	})
}

export async function updateCartItemQty(input: {
	itemId: string
	qty: number
}) {
	return apiFetch<CartResponse>(`/api/cart/items/${input.itemId}`, {
		method: 'PATCH',
		auth: true, // ✅
		body: JSON.stringify({ qty: input.qty }),
	})
}

export async function removeCartItem(itemId: string) {
	return apiFetch<CartResponse>(`/api/cart/items/${itemId}`, {
		method: 'DELETE',
		auth: true, // ✅
	})
}

export async function clearCart() {
	return apiFetch<CartResponse>('/api/cart', {
		method: 'DELETE',
		auth: true, // ✅
	})
}
