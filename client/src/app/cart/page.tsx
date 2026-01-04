'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
	clearCart,
	getCart,
	removeCartItem,
	updateCartItemQty,
} from '@/features/cart/cart.api'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export default function CartPage() {
	const qc = useQueryClient()

	const { data, isLoading } = useQuery({
		queryKey: ['cart'],
		queryFn: () => getCart(),
	})

	const cart = data?.cart

	const updateQtyMut = useMutation({
		mutationFn: updateCartItemQty,
		onSuccess: () => qc.invalidateQueries({ queryKey: ['cart'] }),
	})

	const removeMut = useMutation({
		mutationFn: removeCartItem,
		onSuccess: () => qc.invalidateQueries({ queryKey: ['cart'] }),
	})

	const clearMut = useMutation({
		mutationFn: clearCart,
		onSuccess: () => qc.invalidateQueries({ queryKey: ['cart'] }),
	})

	if (isLoading) return <div className='p-6'>Loading...</div>

	return (
		<main className='mx-auto max-w-4xl px-4 py-6'>
			<div className='flex items-center justify-between'>
				<h1 className='text-2xl font-semibold'>Cart</h1>
				<Button
					variant='outline'
					disabled={!cart?.items?.length || clearMut.isPending}
					onClick={() => clearMut.mutate()}
				>
					{clearMut.isPending ? 'Clearing...' : 'Clear'}
				</Button>
			</div>

			<div className='mt-4 space-y-3'>
				{cart?.items?.length ? (
					cart.items.map(it => (
						<Card key={it.id}>
							<CardContent className='p-4 flex items-center justify-between gap-4'>
								<div className='min-w-0'>
									<div className='font-medium truncate'>{it.productName}</div>
									<div className='text-sm text-muted-foreground'>
										{it.variantLabel}
									</div>
								</div>

								<div className='flex items-center gap-2'>
									<Button
										variant='outline'
										size='sm'
										disabled={it.qty <= 1 || updateQtyMut.isPending}
										onClick={() =>
											updateQtyMut.mutate({ itemId: it.id, qty: it.qty - 1 })
										}
									>
										-
									</Button>

									<div className='w-8 text-center'>{it.qty}</div>

									<Button
										variant='outline'
										size='sm'
										disabled={updateQtyMut.isPending}
										onClick={() =>
											updateQtyMut.mutate({ itemId: it.id, qty: it.qty + 1 })
										}
									>
										+
									</Button>

									<Button
										variant='destructive'
										size='sm'
										disabled={removeMut.isPending}
										onClick={() => removeMut.mutate(it.id)}
									>
										Remove
									</Button>
								</div>

								<div className='font-semibold whitespace-nowrap'>
									₩ {it.lineTotal.toLocaleString()}
								</div>
							</CardContent>
						</Card>
					))
				) : (
					<p className='text-muted-foreground'>Cart is empty</p>
				)}
			</div>

			<div className='mt-6 flex items-center justify-between'>
				<div className='text-sm text-muted-foreground'>
					Items: {cart?.summary?.itemCount ?? 0}
				</div>
				<div className='text-right'>
					<div className='text-sm text-muted-foreground'>Subtotal</div>
					<div className='text-xl font-semibold'>
						₩ {cart?.summary?.subtotal?.toLocaleString?.() ?? '0'}
					</div>
				</div>
			</div>

			<div className='mt-4 flex justify-end'>
				<a href='/checkout'>
					<Button disabled={!cart?.items?.length}>Checkout</Button>
				</a>
			</div>
		</main>
	)
}
