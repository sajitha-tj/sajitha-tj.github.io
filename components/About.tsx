import React from 'react'
import { LuBriefcase, LuGraduationCap } from 'react-icons/lu'
import WinkingPhoto from './easter-eggs/WinkingPhoto'
import { getData } from '@/lib/data'

const ICONS = { work: LuBriefcase, degree: LuGraduationCap }

const About = () => {
  const { name, about } = getData()

  return (
    <section id='about' className='page-gutter section-padding bg-brand flex flex-col md:flex-row gap-7 md:gap-14 md:items-center'>
        <WinkingPhoto
            src={about.photo}
            alt={name}
            className='w-full md:w-[37%] max-w-[460px] aspect-square'
        />
        <div className='flex-1 min-w-0'>
            <h2 className='display-heading section-title mb-7'>About</h2>
            <p className='max-w-[60ch]'>
                {about.text}
            </p>
            <ul className='mt-8 flex flex-wrap gap-3'>
                {about.highlights.map(({ icon, title, place }) => {
                    const Icon = ICONS[icon]
                    return (
                        <li key={title} className='flex items-center gap-3 px-3.5 py-3 bg-ink text-white'>
                            <Icon aria-hidden className='flex-none text-2xl text-brand' />
                            <div className='leading-snug'>
                                <p className='text-base leading-snug font-bold'>{title}</p>
                                <p className='text-sm text-neutral-300'>{place}</p>
                            </div>
                        </li>
                    )
                })}
            </ul>
        </div>
    </section>
  )
}

export default About
