import React from 'react'

const Footer = () => {
  return (
    <footer id='contact' className='page-gutter bg-brand text-ink font-archivo pt-[clamp(56px,6vw,88px)] pb-10'>
        <h2 className='display-heading text-[clamp(48px,7.2vw,104px)]'>
            Let&apos;s connect and build something amazing together.
        </h2>
        <div className='flex flex-wrap gap-x-8 gap-y-2 mt-12 text-xl font-bold'>
            {contactLinks.map((link) => (
                <a
                    key={link.label}
                    href={link.href}
                    className='py-2.5 underline underline-offset-4 decoration-2 hover:no-underline'
                    target='_blank'
                >
                    {link.label}
                </a>
            ))}
        </div>
        <p className='mt-10 text-sm'>
            Designed and Developed by Sajitha Jayawickrama. Built with Next.js and Tailwind CSS.
        </p>
    </footer>
  )
}

const contactLinks = [
    { label: 'GitHub', href: 'https://github.com/sajitha-tj/' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/sajitha-tj/' },
    { label: 'Behance', href: 'https://www.behance.net/sajitha_jayawickrama' },
    { label: 'Medium', href: 'https://medium.com/@sajitha-tj' },
    { label: 'Email', href: 'mailto:sajitha.21@cse.mrt.ac.lk' },
]

export default Footer
