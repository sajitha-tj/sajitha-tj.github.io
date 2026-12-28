import React from 'react'
import SiteNav from './SiteNav'
import { BackgroundBeams } from './ui/background-beams'
import { FaBehance, FaGithub, FaLinkedin, FaMedium } from 'react-icons/fa6'
import { LuMail } from 'react-icons/lu'
import type { IconType } from 'react-icons'
import { getData } from '@/lib/data'

const Hero = () => {
  const { name, tagline, links } = getData()
  const socialLinks = links.filter(({ label }) => icons[label])

  return (
    <header className='page-gutter w-full h-screen min-h-[560px] bg-black text-white pt-5 pb-20 relative overflow-hidden flex flex-col'>
        <SiteNav />
        <div className='flex-1 flex flex-col justify-center items-center md:items-start relative z-10'>
            <h1 className='text-[clamp(36px,4.7vw,60px)] leading-[1.32] tracking-wide text-center md:text-left font-bold'>
                Hey There! I&#39;m <br />
                <span className='text-brand'>{name}</span>
            </h1>
            <p className='uppercase tracking-widest text-[13px] mt-3 text-center md:text-left leading-normal'>
                {tagline}
            </p>
            {/* links */}
            <div className='mt-3 md:-ml-[11px] text-[22px] flex gap-2'>
                {socialLinks.map(({ label, url }) => {
                    const Icon = icons[label]
                    return (
                        <a
                            key={label}
                            href={url}
                            aria-label={label}
                            className='w-11 h-11 flex items-center justify-center transition-colors hover:text-brand duration-100'
                            target='_blank'
                        >
                            <Icon />
                        </a>
                    )
                })}
            </div>
        </div>
        <BackgroundBeams />
    </header>
  )
}

// Links with one of these labels in data.yaml get an icon in the hero
const icons: Record<string, IconType> = {
    GitHub: FaGithub,
    LinkedIn: FaLinkedin,
    Behance: FaBehance,
    Medium: FaMedium,
    Email: LuMail,
}

export default Hero
