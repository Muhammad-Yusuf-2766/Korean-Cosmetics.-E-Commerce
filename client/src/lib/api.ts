const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000'

type ApiErrorBody = { success?: boolean; message?: string; errors?: unknown }

export class ApiError extends Error {
	status: number
	body?: ApiErrorBody

	constructor(status: number, message: string, body?: ApiErrorBody) {
		super(message)
		this.status = status
		this.body = body
	}
}

/**
 * ✅ Bitta joyda fetch qoidalarini boshqaramiz:
 * - JSON parse
 * - error handling
 * - Authorization header (token bo'lsa)
 * - credentials: "include" (guestId cookie uchun)
 */
export async function apiFetch<T>(
	path: string,
	options: RequestInit & { auth?: boolean } = {}
): Promise<T> {
	const url = `${BASE_URL}${path}`

	const headers = new Headers(options.headers)

	// default JSON
	if (!headers.has('Content-Type') && options.body) {
		headers.set('Content-Type', 'application/json')
	}

	// auth bo'lsa token qo'yamiz (localStorage)
	if (options.auth) {
		const token =
			typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null
		if (token) headers.set('Authorization', `Bearer ${token}`)
	}

	const res = await fetch(url, {
		...options,
		headers,
		// ✅ guest cart cookie saqlanishi uchun
		credentials: 'include',
	})

	// No Content bo'lsa
	if (res.status === 204) return null as T

	const text = await res.text()
	const data = text ? JSON.parse(text) : null

	if (!res.ok) {
		const message = data?.message || `Request failed (${res.status})`
		throw new ApiError(res.status, message, data)
	}

	return data as T
}
