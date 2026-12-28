import React from 'react'
import { getData } from '@/lib/data'

const Footer = () => {
  const { name, links } = getData()

  return (
    <footer id='contact' className='page-gutter bg-brand text-ink font-archivo pt-[clamp(56px,6vw,88px)] pb-10'>
        <h2 className='display-heading text-[clamp(48px,7.2vw,104px)]'>
            Let&apos;s connect and build something amazing together.
        </h2>
        <div className='flex flex-wrap gap-x-8 gap-y-2 mt-12 text-xl font-bold'>
            {links.map((link) => (
                <a
                    key={link.label}
                    href={link.url}
                    className='py-2.5 underline underline-offset-4 decoration-2 hover:no-underline'
                    target='_blank'
                >
                    {link.label}
                </a>
            ))}
        </div>
        <p className='mt-10 text-sm'>
            Designed and Developed by {name}. Built with Next.js and Tailwind CSS.
        </p>
    </footer>
  )
}

export default Footer
