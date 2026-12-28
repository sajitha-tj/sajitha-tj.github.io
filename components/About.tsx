import React from 'react'
import { getData } from '@/lib/data'

const About = () => {
  const { name, about } = getData()

  return (
    <section id='about' className='page-gutter bg-brand pt-[clamp(56px,6vw,88px)] flex flex-col md:flex-row gap-7 md:gap-14 md:items-end'>
        <img
            src={about.photo}
            alt={name}
            className='w-full md:w-[37%] max-w-[460px] aspect-square object-cover grayscale contrast-[1.08]'
        />
        <div className='flex-1 min-w-0 pb-10'>
            <h2 className='display-heading section-title mb-7'>About</h2>
            <p className='text-[clamp(22px,2.4vw,32px)] leading-tight font-semibold'>
                {about.headline}
            </p>
            <p className='mt-5 max-w-[60ch]'>
                {about.text}
            </p>
        </div>
    </section>
  )
}

export default About
