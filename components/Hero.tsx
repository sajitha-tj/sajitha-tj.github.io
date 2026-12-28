import React from 'react'
import SiteNav from './SiteNav'
import { BackgroundBeams } from './ui/background-beams'
import { FaBehance, FaGithub, FaLinkedin, FaMedium } from 'react-icons/fa6'
import { LuMail } from 'react-icons/lu'

const Hero = () => {
  return (
    <header className='page-gutter w-full h-screen min-h-[560px] bg-black text-white pt-5 pb-20 relative overflow-hidden flex flex-col'>
        <SiteNav />
        <div className='flex-1 flex flex-col justify-center items-center md:items-start relative z-10'>
            <h1 className='text-[clamp(36px,4.7vw,60px)] leading-[1.32] tracking-wide text-center md:text-left font-bold'>
                Hey There! I&#39;m <br />
                <span className='text-brand'>Sajitha Jayawickrama</span>
            </h1>
            <p className='uppercase tracking-widest text-[13px] mt-3 text-center md:text-left leading-normal'>
                Designer | Developer
            </p>
            {/* links */}
            <div className='mt-3 md:-ml-[11px] text-[22px] flex gap-2'>
                {socialLinks.map(({ label, href, icon: Icon }) => (
                    <a
                        key={label}
                        href={href}
                        aria-label={label}
                        className='w-11 h-11 flex items-center justify-center transition-colors hover:text-brand duration-100'
                        target='_blank'
                    >
                        <Icon />
                    </a>
                ))}
            </div>
        </div>
        <BackgroundBeams />
    </header>
  )
}

const socialLinks = [
    { label: 'GitHub', href: 'https://github.com/sajitha-tj/', icon: FaGithub },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/sajitha-tj/', icon: FaLinkedin },
    { label: 'Behance', href: 'https://www.behance.net/sajitha_jayawickrama', icon: FaBehance },
    { label: 'Medium', href: 'https://medium.com/@sajitha-tj', icon: FaMedium },
    { label: 'Email', href: 'mailto:sajitha.21@cse.mrt.ac.lk', icon: LuMail },
]

export default Hero
