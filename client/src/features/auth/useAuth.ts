'use client'

import { useQuery } from '@tanstack/react-query'
import { meApi } from './auth.api'

/**
 * ✅ Token bor bo'lsa: /me chaqirib userni oladi
 * Token bo'lmasa: query'ni o'chirib qo'yamiz
 */
export function useAuthMe() {
	const tokenExists =
		typeof window !== 'undefined' && !!localStorage.getItem('accessToken')

	return useQuery({
		queryKey: ['auth', 'me'],
		queryFn: () => meApi(),
		enabled: tokenExists, // token bo'lsa ishlaydi
		retry: false, // xatoda qayta urinish yo'q
	})
}
