/* eslint-disable react-hooks/set-state-in-effect */
'use client'

import { Button } from '@/components/ui/button'
import { ChevronRight, Sparkles, Star } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function MainPage() {
	const [isVisible, setIsVisible] = useState(false)

	useEffect(() => {
		setIsVisible(true)
	}, [])

	return (
		<div className='min-h-screen bg-cream'>
			{/* Hero Section */}
			<section className='relative pt-24 sm:pt-32 pb-16 sm:pb-24 overflow-hidden'>
				<div className='container mx-auto px-4 sm:px-6 lg:px-8'>
					<div className='grid lg:grid-cols-2 gap-12 lg:gap-16 items-center'>
						{/* Left Content */}
						<div className='space-y-8 text-center lg:text-left'>
							<div
								className={`inline-flex items-center gap-2 px-4 py-2 bg-sage/10 rounded-full text-sm text-forest transition-all duration-700 ${
									isVisible
										? 'opacity-100 translate-y-0'
										: 'opacity-0 -translate-y-4'
								}`}
							>
								<Sparkles className='h-4 w-4 text-coral' />
								<span>New Spring Collection</span>
							</div>

							<h1
								className={`text-4xl sm:text-5xl lg:text-7xl font-serif font-bold text-forest leading-tight text-balance transition-all duration-1000 delay-100 ${
									isVisible
										? 'opacity-100 translate-y-0'
										: 'opacity-0 translate-y-8'
								}`}
							>
								Discover the essence of{' '}
								<span className='text-coral italic'>K-beauty</span>
							</h1>

							<p
								className={`text-base sm:text-lg text-forest/70 leading-relaxed max-w-xl mx-auto lg:mx-0 transition-all duration-1000 delay-200 ${
									isVisible
										? 'opacity-100 translate-y-0'
										: 'opacity-0 translate-y-8'
								}`}
							>
								Experience the transformative power of Korean skincare. Our
								curated collection brings you authentic, premium beauty
								solutions for radiant, healthy skin.
							</p>

							<div
								className={`flex flex-col sm:flex-row gap-4 justify-center lg:justify-start transition-all duration-1000 delay-300 ${
									isVisible
										? 'opacity-100 translate-y-0'
										: 'opacity-0 translate-y-8'
								}`}
							>
								<Button
									size='lg'
									className='bg-forest text-cream hover:bg-sage transition-all duration-300 group'
									asChild
								>
									<Link href='/products'>
										Shop Collection
										<ChevronRight className='ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform' />
									</Link>
								</Button>
								<Button
									size='lg'
									variant='outline'
									className='border-2 border-forest text-forest hover:bg-forest hover:text-cream transition-all duration-300 bg-transparent'
									asChild
								>
									<Link href='/about'>Learn More</Link>
								</Button>
							</div>

							{/* Social Proof */}
							<div
								className={`flex flex-col sm:flex-row items-center gap-6 justify-center lg:justify-start pt-4 transition-all duration-1000 delay-500 ${
									isVisible ? 'opacity-100' : 'opacity-0'
								}`}
							>
								<div className='flex items-center gap-2'>
									<div className='flex -space-x-2'>
										{[1, 2, 3, 4].map(i => (
											<div
												key={i}
												className='h-10 w-10 rounded-full bg-sage border-2 border-cream flex items-center justify-center text-xs text-forest font-medium'
											>
												{i}K
											</div>
										))}
									</div>
								</div>
								<div className='flex flex-col'>
									<div className='flex gap-1'>
										{[1, 2, 3, 4, 5].map(i => (
											<Star key={i} className='h-4 w-4 fill-coral text-coral' />
										))}
									</div>
									<p className='text-sm text-forest/60 mt-1'>
										Trusted by 10K+ customers
									</p>
								</div>
							</div>
						</div>

						{/* Right Image Grid */}
						<div className='relative'>
							<div className='grid grid-cols-2 gap-4'>
								<div
									className={`space-y-4 transition-all duration-1000 delay-200 ${
										isVisible
											? 'opacity-100 translate-x-0'
											: 'opacity-0 -translate-x-8'
									}`}
								>
									<div className='aspect-[3/4] bg-sage/20 rounded-3xl overflow-hidden'>
										<img
											src='/korean-skincare-serum-bottle-minimal-white-backgro.jpg'
											alt='Skincare Product'
											className='w-full h-full object-cover hover:scale-105 transition-transform duration-500'
										/>
									</div>
									<div className='aspect-square bg-sage/20 rounded-3xl overflow-hidden'>
										<img
											src='/korean-cosmetics-moisturizer-jar-minimal-aesthetic.jpg'
											alt='Moisturizer'
											className='w-full h-full object-cover hover:scale-105 transition-transform duration-500'
										/>
									</div>
								</div>
								<div
									className={`space-y-4 pt-8 transition-all duration-1000 delay-400 ${
										isVisible
											? 'opacity-100 translate-x-0'
											: 'opacity-0 translate-x-8'
									}`}
								>
									<div className='aspect-square bg-sage/20 rounded-3xl overflow-hidden'>
										<img
											src='/korean-beauty-essence-bottle-elegant-minimal.jpg'
											alt='Essence'
											className='w-full h-full object-cover hover:scale-105 transition-transform duration-500'
										/>
									</div>
									<div className='aspect-[3/4] bg-sage/20 rounded-3xl overflow-hidden'>
										<img
											src='/korean-skincare-set-minimal-clean-aesthetic.jpg'
											alt='Skincare Set'
											className='w-full h-full object-cover hover:scale-105 transition-transform duration-500'
										/>
									</div>
								</div>
							</div>

							{/* Floating Badge */}
							<div
								className={`absolute -bottom-4 left-1/2 -translate-x-1/2 bg-cream border-2 border-forest rounded-2xl px-6 py-4 shadow-lg transition-all duration-1000 delay-700 ${
									isVisible
										? 'opacity-100 translate-y-0'
										: 'opacity-0 translate-y-8'
								}`}
							>
								<div className='flex items-center gap-3'>
									<div className='h-12 w-12 rounded-full bg-coral/10 flex items-center justify-center'>
										<Sparkles className='h-6 w-6 text-coral' />
									</div>
									<div>
										<p className='text-sm font-semibold text-forest'>
											Premium Quality
										</p>
										<p className='text-xs text-forest/60'>Authentic K-beauty</p>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* Categories Section */}
			<section className='py-16 sm:py-24 bg-white'>
				<div className='container mx-auto px-4 sm:px-6 lg:px-8'>
					<div className='text-center mb-12'>
						<h2 className='text-3xl sm:text-4xl font-serif font-bold text-forest mb-4'>
							Shop by Category
						</h2>
						<p className='text-forest/70 max-w-2xl mx-auto'>
							Explore our carefully curated selection of premium Korean beauty
							products
						</p>
					</div>

					<div className='grid sm:grid-cols-2 lg:grid-cols-4 gap-6'>
						{[
							{ name: 'Skincare', icon: '✨', color: 'bg-sage/10' },
							{ name: 'Makeup', icon: '💄', color: 'bg-coral/10' },
							{ name: 'Masks', icon: '🌸', color: 'bg-sage/10' },
							{ name: 'Sets', icon: '🎁', color: 'bg-coral/10' },
						].map((category, index) => (
							<Link
								key={category.name}
								href={`/category/${category.name.toLowerCase()}`}
								className={`group p-8 rounded-3xl ${category.color} hover:scale-105 transition-all duration-300 cursor-pointer`}
								style={{
									animationDelay: `${index * 100}ms`,
								}}
							>
								<div className='text-4xl mb-4'>{category.icon}</div>
								<h3 className='text-xl font-semibold text-forest mb-2'>
									{category.name}
								</h3>
								<p className='text-sm text-forest/60 group-hover:text-forest transition-colors'>
									Explore {category.name.toLowerCase()}
								</p>
							</Link>
						))}
					</div>
				</div>
			</section>
		</div>
	)
}
