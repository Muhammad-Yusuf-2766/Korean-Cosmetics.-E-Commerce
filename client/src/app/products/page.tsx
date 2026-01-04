/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select'
import { listProducts } from '@/features/catalog/catalog.api'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { useMemo, useState } from 'react'

export default function ProductsPage() {
	const [search, setSearch] = useState('')
	const [sort, setSort] = useState<'new' | 'priceAsc' | 'priceDesc' | 'rating'>(
		'new'
	)
	const [page, setPage] = useState(1)

	const params = useMemo(
		() => ({ search, sort, page, limit: 12 }),
		[search, sort, page]
	)

	const { data, isLoading, error } = useQuery({
		queryKey: ['products', params],
		queryFn: () => listProducts(params),
	})

	return (
		<main className='mx-auto max-w-6xl px-4 py-6'>
			<div className='flex items-end justify-between gap-4 flex-wrap'>
				<div>
					<h1 className='text-2xl font-semibold'>Products</h1>
					<p className='text-sm text-muted-foreground'>
						Search, sort, and explore Korean cosmetics.
					</p>
				</div>

				<div className='flex gap-2 items-center'>
					<Input
						placeholder='Search products...'
						value={search}
						onChange={e => {
							setSearch(e.target.value)
							setPage(1)
						}}
						className='w-[220px]'
					/>

					<Select
						value={sort}
						onValueChange={(v: any) => {
							setSort(v)
							setPage(1)
						}}
					>
						<SelectTrigger className='w-[160px]'>
							<SelectValue placeholder='Sort' />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value='new'>Newest</SelectItem>
							<SelectItem value='priceAsc'>Price: Low</SelectItem>
							<SelectItem value='priceDesc'>Price: High</SelectItem>
							<SelectItem value='rating'>Top rated</SelectItem>
						</SelectContent>
					</Select>
				</div>
			</div>

			{isLoading && <p className='mt-6'>Loading...</p>}
			{error && <p className='mt-6 text-red-600'>Failed to load products</p>}

			<div className='mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>
				{data?.items?.map(p => {
					const img = p.images?.[0]?.url ?? ''
					const minPrice = Math.min(...p.variants.map(v => v.price))
					return (
						<Link key={p._id} href={`/products/${p.slug}`}>
							<Card className='hover:shadow-sm transition'>
								<CardContent className='p-4'>
									<div className='aspect-[4/3] bg-muted rounded-md overflow-hidden'>
										{img ? (
											// next/image keyin qo‘shamiz
											<img
												src={img}
												alt={p.name}
												className='h-full w-full object-cover'
											/>
										) : (
											<div className='h-full w-full flex items-center justify-center text-sm text-muted-foreground'>
												No image
											</div>
										)}
									</div>

									<div className='mt-3 flex items-start justify-between gap-2'>
										<div>
											<div className='font-medium line-clamp-1'>{p.name}</div>
											<div className='text-sm text-muted-foreground'>
												₩ {minPrice.toLocaleString()}
											</div>
										</div>

										<div className='text-right'>
											<Badge variant='secondary'>
												{p.ratingAvg.toFixed(1)} ★ ({p.reviewCount})
											</Badge>
										</div>
									</div>
								</CardContent>
							</Card>
						</Link>
					)
				})}
			</div>

			{/* Pagination */}
			{data?.pagination && (
				<div className='mt-6 flex items-center justify-center gap-2'>
					<button
						className='px-3 py-1 border rounded'
						disabled={page <= 1}
						onClick={() => setPage(p => p - 1)}
					>
						Prev
					</button>
					<span className='text-sm'>
						Page {data.pagination.page} / {data.pagination.totalPages}
					</span>
					<button
						className='px-3 py-1 border rounded'
						disabled={page >= data.pagination.totalPages}
						onClick={() => setPage(p => p + 1)}
					>
						Next
					</button>
				</div>
			)}
		</main>
	)
}
