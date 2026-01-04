'use client'

import { Button } from '@/components/ui/button'
import Link from 'next/link'

export function SiteHeader() {
	return (
		<header className='border-b'>
			<div className='mx-auto max-w-6xl px-4 py-3 flex items-center justify-between'>
				<Link href='/' className='font-semibold'>
					K-Beauty Shop
				</Link>

				<nav className='flex items-center gap-2'>
					<Link href='/products' className='text-sm'>
						Products
					</Link>
					<Link href='/cart' className='text-sm'>
						Cart
					</Link>
					<Link href='/login'>
						<Button variant='outline' size='sm'>
							Login
						</Button>
					</Link>
				</nav>
			</div>
		</header>
	)
}
