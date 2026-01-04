'use client'

import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

export default function OrderSuccessPage() {
	const sp = useSearchParams()
	const orderNo = sp.get('orderNo')

	return (
		<main className='mx-auto max-w-2xl px-4 py-10 text-center'>
			<h1 className='text-2xl font-semibold'>Order Completed 🎉</h1>
			<p className='mt-2 text-muted-foreground'>Order No: {orderNo}</p>

			<div className='mt-6 flex justify-center gap-2'>
				<Link href='/orders'>
					<Button>My Orders</Button>
				</Link>
				<Link href='/products'>
					<Button variant='outline'>Continue Shopping</Button>
				</Link>
			</div>
		</main>
	)
}
