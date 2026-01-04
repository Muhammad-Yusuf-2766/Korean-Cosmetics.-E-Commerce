'use client'

import { Button } from '@/components/ui/button'
import { ShoppingBag } from 'lucide-react'
import Link from 'next/link'

export function SiteHeader() {
	return (
		<header className='border-b'>
			<nav className='fixed top-0 left-0 right-0 z-50 bg-cream/80 backdrop-blur-md border-b border-sage/10'>
				<div className='container mx-auto px-4 sm:px-6 lg:px-8'>
					<div className='flex items-center justify-between h-16 sm:h-20'>
						<Link
							href='/'
							className='text-xl sm:text-2xl font-serif font-bold text-forest tracking-tight'
						>
							SEOUL美
						</Link>
						<div className='hidden md:flex items-center gap-8'>
							<Link
								href='/products'
								className='text-sm text-forest hover:text-sage transition-colors'
							>
								Products
							</Link>
							<Link
								href='/collections'
								className='text-sm text-forest hover:text-sage transition-colors'
							>
								Collections
							</Link>
							<Link
								href='/about'
								className='text-sm text-forest hover:text-sage transition-colors'
							>
								About
							</Link>
						</div>
						<div className='flex items-center gap-4'>
							<Button
								variant='ghost'
								size='icon'
								className='text-forest hover:text-sage'
							>
								<ShoppingBag className='h-5 w-5' />
							</Button>
						</div>
					</div>
				</div>
			</nav>
		</header>
	)
}
