'use client'

import { registerApi } from '@/features/auth/auth.api'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function RegisterPage() {
	const router = useRouter()
	const [email, setEmail] = useState('')
	const [name, setName] = useState('')
	const [password, setPassword] = useState('')
	const [error, setError] = useState<string | null>(null)
	const [loading, setLoading] = useState(false)

	async function onSubmit(e: React.FormEvent) {
		e.preventDefault()
		setError(null)
		setLoading(true)

		try {
			const res = await registerApi({ email, password, name })

			// ✅ register qilgandan keyin ham token berilyapti
			localStorage.setItem('accessToken', res.accessToken)

			router.push('/')
		} catch (err: unknown) {
			setError(err instanceof Error ? err.message : 'Register failed')
		} finally {
			setLoading(false)
		}
	}

	return (
		<div
			className='bg-background py-10 px-4'
			style={{ maxWidth: 420, margin: '40px auto' }}
		>
			<h1>Register</h1>

			<form onSubmit={onSubmit}>
				<div style={{ marginTop: 12 }}>
					<label>Name</label>
					<input
						value={name}
						onChange={e => setName(e.target.value)}
						style={{ width: '100%' }}
					/>
				</div>

				<div style={{ marginTop: 12 }}>
					<label>Email</label>
					<input
						value={email}
						onChange={e => setEmail(e.target.value)}
						style={{ width: '100%' }}
					/>
				</div>

				<div style={{ marginTop: 12 }}>
					<label>Password</label>
					<input
						type='password'
						value={password}
						onChange={e => setPassword(e.target.value)}
						style={{ width: '100%' }}
					/>
				</div>

				{error && <p style={{ color: 'red' }}>{error}</p>}

				<button disabled={loading} style={{ marginTop: 12 }}>
					{loading ? 'Loading...' : 'Create account'}
				</button>
			</form>
		</div>
	)
}
