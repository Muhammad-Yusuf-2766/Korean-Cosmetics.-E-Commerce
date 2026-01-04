'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams, useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'

import { addToCart } from '@/features/cart/cart.api'
import { getProductDetail } from '@/features/catalog/catalog.api'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { createReview, listReviews } from '@/features/review/reviews.api'

function hasToken() {
	return typeof window !== 'undefined' && !!localStorage.getItem('accessToken')
}

export default function ProductDetailPage() {
	const params = useParams<{ slug: string }>()
	const slug = params.slug
	const router = useRouter()
	const qc = useQueryClient()

	// ----------------------------
	// Product Query
	// ----------------------------
	const productQuery = useQuery({
		queryKey: ['product', slug],
		queryFn: () => getProductDetail(slug),
	})

	const product = productQuery.data?.product

	const variants = useMemo(() => product?.variants ?? [], [product])
	const [variantId, setVariantId] = useState<string>('')

	// ----------------------------
	// Add to Cart mutation
	// ----------------------------
	const addMut = useMutation({
		mutationFn: (payload: {
			productId: string
			variantId: string
			qty: number
		}) => addToCart(payload),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ['cart'] })
			router.push('/cart')
		},
	})

	// ----------------------------
	// Reviews Query (needs productId)
	// ----------------------------
	const [reviewPage, setReviewPage] = useState(1)

	const reviewsQuery = useQuery({
		// productId o'zgarsa refetch bo'ladi
		queryKey: ['reviews', product?._id, reviewPage],
		queryFn: () => listReviews(product!._id, reviewPage, 5),
		enabled: !!product?._id, // product kelmaguncha chaqirmaymiz
	})

	// ----------------------------
	// Review Form state
	// ----------------------------
	const [rating, setRating] = useState(5)
	const [title, setTitle] = useState('')
	const [content, setContent] = useState('')
	const [reviewError, setReviewError] = useState<string | null>(null)

	const createReviewMut = useMutation({
		mutationFn: (payload: {
			productId: string
			rating: number
			title?: string
			content: string
		}) => createReview(payload),
		onSuccess: async () => {
			setTitle('')
			setContent('')
			setReviewError(null)

			// ✅ reviews list yangilansin
			if (product?._id)
				await qc.invalidateQueries({ queryKey: ['reviews', product._id] })

			// ✅ product ratingAvg/reviewCount yangilanishi uchun
			await qc.invalidateQueries({ queryKey: ['product', slug] })
		},
		onError: (err: any) => {
			setReviewError(err?.message ?? 'Failed to create review')
		},
	})

	// ----------------------------
	// Loading / Error
	// ----------------------------
	if (productQuery.isLoading) return <div className='p-6'>Loading...</div>
	if (productQuery.error || !product)
		return <div className='p-6 text-red-600'>Product not found</div>

	const img = product.images?.[0]?.url ?? ''
	const defaultVariant = variants[0]
	const selectedVariantId = variantId || defaultVariant?._id

	const ratingAvg = Number(product.ratingAvg ?? 0)
	const reviewCount = Number(product.reviewCount ?? 0)

	return (
		<main className='mx-auto max-w-5xl px-4 py-6'>
			{/* Top: Product */}
			<div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
				<Card>
					<CardContent className='p-4'>
						<div className='aspect-square bg-muted rounded-md overflow-hidden'>
							{img ? (
								<img
									src={img}
									alt={product.name}
									className='h-full w-full object-cover'
								/>
							) : (
								<div className='h-full w-full flex items-center justify-center text-sm text-muted-foreground'>
									No image
								</div>
							)}
						</div>
					</CardContent>
				</Card>

				<div>
					<div className='flex items-start justify-between gap-3'>
						<h1 className='text-2xl font-semibold'>{product.name}</h1>
						<Badge variant='secondary'>
							{ratingAvg.toFixed(1)} ★ ({reviewCount})
						</Badge>
					</div>

					<p className='mt-2 text-sm text-muted-foreground'>
						{product.shortDescription ?? ''}
					</p>

					{/* Variant select */}
					<div className='mt-4'>
						<div className='text-sm font-medium mb-2'>Variant</div>
						<Select
							value={selectedVariantId}
							onValueChange={v => setVariantId(v)}
						>
							<SelectTrigger className='w-full'>
								<SelectValue placeholder='Select variant' />
							</SelectTrigger>
							<SelectContent>
								{variants.map((v: any) => (
									<SelectItem key={v._id} value={v._id}>
										{v.optionLabel} — ₩ {Number(v.price).toLocaleString()}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>

					{/* Add to cart */}
					<Button
						className='mt-4 w-full'
						disabled={!selectedVariantId || addMut.isPending}
						onClick={() =>
							addMut.mutate({
								productId: product._id,
								variantId: selectedVariantId,
								qty: 1,
							})
						}
					>
						{addMut.isPending ? 'Adding...' : 'Add to Cart'}
					</Button>

					{addMut.error && (
						<p className='mt-2 text-sm text-red-600'>
							{(addMut.error as any)?.message ?? 'Add to cart failed'}
						</p>
					)}

					{/* Optional details */}
					{product.description && (
						<>
							<Separator className='my-6' />
							<div>
								<h2 className='font-semibold'>Description</h2>
								<p className='mt-2 text-sm leading-6 text-muted-foreground whitespace-pre-line'>
									{product.description}
								</p>
							</div>
						</>
					)}
				</div>
			</div>

			{/* Reviews Section */}
			<Separator className='my-10' />

			<section>
				<div className='flex items-center justify-between'>
					<h2 className='text-xl font-semibold'>Reviews</h2>
					{reviewsQuery.isFetching && (
						<span className='text-sm text-muted-foreground'>Refreshing...</span>
					)}
				</div>

				{/* Reviews list */}
				<div className='mt-4 space-y-3'>
					{reviewsQuery.isLoading && <p>Loading reviews...</p>}

					{!reviewsQuery.isLoading &&
						reviewsQuery.data?.items?.length === 0 && (
							<p className='text-muted-foreground'>No reviews yet.</p>
						)}

					{reviewsQuery.data?.items?.map((r: any) => (
						<Card key={r.id}>
							<CardContent className='p-4'>
								<div className='flex items-start justify-between gap-3'>
									<div className='min-w-0'>
										<div className='font-medium truncate'>
											{r.user?.name ?? 'User'}
										</div>
										<div className='text-sm text-muted-foreground'>
											{new Date(r.createdAt).toLocaleDateString()}
										</div>
									</div>
									<Badge variant='secondary'>
										{Number(r.rating).toFixed(0)} ★
									</Badge>
								</div>

								{r.title && <div className='mt-2 font-medium'>{r.title}</div>}
								<p className='mt-2 text-sm leading-6 text-muted-foreground whitespace-pre-line'>
									{r.content}
								</p>
							</CardContent>
						</Card>
					))}
				</div>

				{/* Pagination */}
				{reviewsQuery.data?.pagination && (
					<div className='mt-4 flex items-center justify-center gap-2'>
						<Button
							variant='outline'
							size='sm'
							disabled={reviewPage <= 1}
							onClick={() => setReviewPage(p => p - 1)}
						>
							Prev
						</Button>
						<span className='text-sm text-muted-foreground'>
							Page {reviewsQuery.data.pagination.page} /{' '}
							{reviewsQuery.data.pagination.totalPages}
						</span>
						<Button
							variant='outline'
							size='sm'
							disabled={reviewPage >= reviewsQuery.data.pagination.totalPages}
							onClick={() => setReviewPage(p => p + 1)}
						>
							Next
						</Button>
					</div>
				)}

				{/* Review form */}
				<Separator className='my-8' />

				<h3 className='text-lg font-semibold'>Write a review</h3>

				{!hasToken() ? (
					<p className='mt-2 text-sm text-muted-foreground'>
						You need to{' '}
						<a className='underline' href='/login'>
							login
						</a>{' '}
						to write a review.
					</p>
				) : (
					<Card className='mt-3'>
						<CardContent className='p-4 space-y-3'>
							<div>
								<div className='text-sm mb-1'>Rating</div>
								<Select
									value={String(rating)}
									onValueChange={v => setRating(Number(v))}
								>
									<SelectTrigger className='w-full'>
										<SelectValue placeholder='Select rating' />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value='5'>5 - Excellent</SelectItem>
										<SelectItem value='4'>4 - Good</SelectItem>
										<SelectItem value='3'>3 - Okay</SelectItem>
										<SelectItem value='2'>2 - Bad</SelectItem>
										<SelectItem value='1'>1 - Terrible</SelectItem>
									</SelectContent>
								</Select>
							</div>

							<div>
								<div className='text-sm mb-1'>Title (optional)</div>
								<Input
									value={title}
									onChange={e => setTitle(e.target.value)}
									placeholder='Short title...'
								/>
							</div>

							<div>
								<div className='text-sm mb-1'>Content</div>
								{/* shadcn textarea komponentini qo'shmaganmiz, oddiy textarea */}
								<textarea
									className='w-full min-h-[120px] rounded-md border bg-background p-2 text-sm'
									value={content}
									onChange={e => setContent(e.target.value)}
									placeholder='Tell us your experience...'
								/>
							</div>

							{reviewError && (
								<p className='text-sm text-red-600'>{reviewError}</p>
							)}
							{createReviewMut.error && (
								<p className='text-sm text-red-600'>
									{(createReviewMut.error as any)?.message ?? 'Error'}
								</p>
							)}

							<Button
								disabled={
									createReviewMut.isPending || content.trim().length < 10
								}
								onClick={() => {
									setReviewError(null)
									createReviewMut.mutate({
										productId: product._id,
										rating,
										title: title.trim() ? title.trim() : undefined,
										content: content.trim(),
									})
								}}
							>
								{createReviewMut.isPending ? 'Submitting...' : 'Submit Review'}
							</Button>

							<p className='text-xs text-muted-foreground'>
								Note: Review is allowed only if you purchased this product.
							</p>
						</CardContent>
					</Card>
				)}
			</section>
		</main>
	)
}
