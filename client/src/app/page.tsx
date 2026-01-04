/* eslint-disable react-hooks/set-state-in-effect */
'use client'

import { useAuthMe } from '@/features/auth/useAuth'
import { useEffect, useState } from 'react'

export default function Home() {
	const [mounted, setMounted] = useState(false)
	const { data, isLoading, error } = useAuthMe()

	useEffect(() => {
		setMounted(true)
	}, [])

	// ⚠️ MUHIM
	if (!mounted) return null

	return (
		<div style={{ padding: 24 }}>
			<h1>K-Beauty Shop</h1>

			<div style={{ marginTop: 12 }}>
				<h3>Auth status</h3>
				{isLoading && <p>Loading...</p>}
				{error && (
					<p style={{ color: 'red' }}>Not logged in (or token expired)</p>
				)}
				{data?.user && <pre>{JSON.stringify(data.user, null, 2)}</pre>}
			</div>
		</div>
	)
}
