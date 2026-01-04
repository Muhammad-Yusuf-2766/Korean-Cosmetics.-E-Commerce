import { apiFetch } from '@/lib/api'

export async function checkoutApi(input: {
	address: {
		receiverName: string
		phone: string
		country: string
		city: string
		zipcode: string
		address1: string
		address2?: string
	}
	shippingMethod?: { methodName: string; fee: number }
	paymentProvider?: 'mock' | 'stripe' | 'kakao' | 'naverpay'
}) {
	return apiFetch<{
		success: true
		orderId: string
		orderNo: string
		status: string
		amount: number
		paymentStatus: string
	}>('/api/orders/checkout', {
		method: 'POST',
		auth: true,
		body: JSON.stringify(input),
	})
}

export async function payApi(orderId: string, input: { success: boolean }) {
	return apiFetch<{ success: true; status: string; paymentStatus: string }>(
		`/api/orders/${orderId}/pay`,
		{
			method: 'POST',
			auth: true,
			body: JSON.stringify(input),
		}
	)
}

export async function myOrdersApi(params: { page?: number; limit?: number }) {
	const qs = new URLSearchParams()
	if (params.page) qs.set('page', String(params.page))
	if (params.limit) qs.set('limit', String(params.limit))

	return apiFetch<{ success: true; items: any[]; pagination: any }>(
		`/api/orders/my?${qs.toString()}`,
		{
			auth: true,
		}
	)
}

export async function myOrderDetailApi(orderNo: string) {
	return apiFetch<{ success: true; order: any }>(`/api/orders/my/${orderNo}`, {
		auth: true,
	})
}
