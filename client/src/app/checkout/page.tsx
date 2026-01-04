'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { checkoutApi, payApi } from '@/features/orders/orders.api'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

export default function CheckoutPage() {
	const qc = useQueryClient()

	const [receiverName, setReceiverName] = useState('Kim')
	const [phone, setPhone] = useState('01012345678')
	const [city, setCity] = useState('Seoul')
	const [zipcode, setZipcode] = useState('12345')
	const [address1, setAddress1] = useState('Gangnam-daero 1')
	const [address2, setAddress2] = useState('101-dong')

	const checkoutMut = useMutation({
		mutationFn: checkoutApi,
	})

	const payMut = useMutation({
		mutationFn: ({ orderId }: { orderId: string }) =>
			payApi(orderId, { success: true }),
		onSuccess: async () => {
			// ✅ payment success bo'lgach cart bo'sh bo'lishi kerak
			await qc.invalidateQueries({ queryKey: ['cart'] })
		},
	})

	async function onCheckout() {
		const res = await checkoutMut.mutateAsync({
			address: {
				receiverName,
				phone,
				country: 'KR',
				city,
				zipcode,
				address1,
				address2,
			},
			shippingMethod: { methodName: 'standard', fee: 3000 },
			paymentProvider: 'mock',
		})

		// Checkoutdan keyin darhol mock pay qilamiz (demo)
		await payMut.mutateAsync({ orderId: res.orderId })
		window.location.href = `/orders/success?orderNo=${res.orderNo}`
	}

	return (
		<main className='mx-auto max-w-3xl px-4 py-6'>
			<h1 className='text-2xl font-semibold'>Checkout</h1>

			<Card className='mt-4'>
				<CardContent className='p-4 space-y-3'>
					<div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
						<div>
							<div className='text-sm mb-1'>Receiver</div>
							<Input
								value={receiverName}
								onChange={e => setReceiverName(e.target.value)}
							/>
						</div>
						<div>
							<div className='text-sm mb-1'>Phone</div>
							<Input value={phone} onChange={e => setPhone(e.target.value)} />
						</div>
					</div>

					<div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
						<div>
							<div className='text-sm mb-1'>City</div>
							<Input value={city} onChange={e => setCity(e.target.value)} />
						</div>
						<div>
							<div className='text-sm mb-1'>Zipcode</div>
							<Input
								value={zipcode}
								onChange={e => setZipcode(e.target.value)}
							/>
						</div>
					</div>

					<div>
						<div className='text-sm mb-1'>Address 1</div>
						<Input
							value={address1}
							onChange={e => setAddress1(e.target.value)}
						/>
					</div>
					<div>
						<div className='text-sm mb-1'>Address 2</div>
						<Input
							value={address2}
							onChange={e => setAddress2(e.target.value)}
						/>
					</div>

					<Button
						className='w-full'
						disabled={checkoutMut.isPending || payMut.isPending}
						onClick={onCheckout}
					>
						{checkoutMut.isPending || payMut.isPending
							? 'Processing...'
							: 'Place Order (Mock Pay)'}
					</Button>

					{(checkoutMut.error || payMut.error) && (
						<p className='text-red-600 text-sm'>
							{(checkoutMut.error as any)?.message ||
								(payMut.error as any)?.message ||
								'Error'}
						</p>
					)}
				</CardContent>
			</Card>
		</main>
	)
}
