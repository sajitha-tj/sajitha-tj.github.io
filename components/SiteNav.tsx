import React from 'react'
import Link from 'next/link'

const SiteNav = () => {
  return (
    <nav aria-label='Main' className='relative z-10 flex flex-wrap gap-x-3.5 md:gap-x-7 text-sm md:text-base font-semibold'>
        {navItems.map((item) => (
            <Link key={item.href} href={item.href} className='py-2.5 transition-colors hover:text-brand duration-100'>
                {item.label}
            </Link>
        ))}
    </nav>
  )
}

const navItems = [
    { label: 'About', href: '/#about' },
    { label: 'Projects', href: '/#projects' },
    { label: 'Resume', href: '/#resume' },
    { label: 'Articles', href: '/articles' },
    { label: 'Contact', href: '/#contact' },
]

export default SiteNav
