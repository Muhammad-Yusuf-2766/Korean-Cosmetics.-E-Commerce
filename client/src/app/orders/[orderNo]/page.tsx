'use client'

import { Card, CardContent } from '@/components/ui/card'
import { myOrderDetailApi } from '@/features/orders/orders.api'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'next/navigation'

export default function OrderDetailPage() {
	const params = useParams<{ orderNo: string }>()
	const orderNo = params.orderNo

	const { data, isLoading, error } = useQuery({
		queryKey: ['orders', 'detail', orderNo],
		queryFn: () => myOrderDetailApi(orderNo),
	})

	if (isLoading) return <div className='p-6'>Loading...</div>
	if (error) return <div className='p-6 text-red-600'>Failed to load</div>

	const order = data?.order

	return (
		<main className='mx-auto max-w-4xl px-4 py-6'>
			<h1 className='text-2xl font-semibold'>Order {order?.orderNo}</h1>
			<p className='text-sm text-muted-foreground'>Status: {order?.status}</p>

			<div className='mt-4 space-y-3'>
				{order?.items?.map((it: any) => (
					<Card key={it._id}>
						<CardContent className='p-4 flex items-center justify-between'>
							<div>
								<div className='font-medium'>{it.productNameSnapshot}</div>
								<div className='text-sm text-muted-foreground'>
									{it.variantLabelSnapshot} × {it.qty}
								</div>
							</div>
							<div className='font-semibold'>
								₩ {it.lineTotal.toLocaleString()}
							</div>
						</CardContent>
					</Card>
				))}
			</div>

			<div className='mt-6 text-right font-semibold'>
				Total: ₩ {order?.pricing?.grandTotal?.toLocaleString?.() ?? '0'}
			</div>
		</main>
	)
}
