import { apiFetch } from '@/lib/api'

export type AuthUser = {
	id: string
	email: string
	name: string
	role: 'customer' | 'admin' | 'manager'
	status: 'active' | 'blocked' | 'deleted'
}

export async function registerApi(input: {
	email: string
	password: string
	name: string
	phone?: string
}) {
	const res = await apiFetch<{
		success: true
		user: AuthUser
		accessToken: string
	}>('/api/auth/register', { method: 'POST', body: JSON.stringify(input) })
	return res
}

export async function loginApi(input: { email: string; password: string }) {
	const res = await apiFetch<{
		success: true
		user: AuthUser
		accessToken: string
	}>('/api/auth/login', { method: 'POST', body: JSON.stringify(input) })
	return res
}

export async function meApi() {
	// auth:true => Authorization header qo'shiladi
	const res = await apiFetch<{ success: true; user: AuthUser }>(
		'/api/auth/me',
		{ auth: true }
	)
	return res
}
