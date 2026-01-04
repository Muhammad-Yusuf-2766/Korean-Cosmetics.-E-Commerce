'use client'

import { Card, CardContent } from '@/components/ui/card'
import { myOrdersApi } from '@/features/orders/orders.api'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'

export default function OrdersPage() {
	const { data, isLoading, error } = useQuery({
		queryKey: ['orders', 'my', 1],
		queryFn: () => myOrdersApi({ page: 1, limit: 20 }),
	})

	if (isLoading) return <div className='p-6'>Loading...</div>
	if (error) return <div className='p-6 text-red-600'>Please login</div>

	return (
		<main className='mx-auto max-w-4xl px-4 py-6'>
			<h1 className='text-2xl font-semibold'>My Orders</h1>

			<div className='mt-4 space-y-3'>
				{data?.items?.map((o: any) => (
					<Link key={o._id} href={`/orders/${o.orderNo}`}>
						<Card className='hover:shadow-sm transition'>
							<CardContent className='p-4 flex items-center justify-between'>
								<div>
									<div className='font-medium'>{o.orderNo}</div>
									<div className='text-sm text-muted-foreground'>
										{o.status}
									</div>
								</div>
								<div className='font-semibold'>
									₩ {o.pricing?.grandTotal?.toLocaleString?.() ?? '-'}
								</div>
							</CardContent>
						</Card>
					</Link>
				))}
			</div>
		</main>
	)
}
