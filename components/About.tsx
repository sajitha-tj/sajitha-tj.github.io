import React from 'react'
import { getData } from '@/lib/data'

const About = () => {
  const { name, about } = getData()

  return (
    <section id='about' className='page-gutter section-padding bg-brand flex flex-col md:flex-row gap-7 md:gap-14 md:items-center'>
        <img
            src={about.photo}
            alt={name}
            className='w-full md:w-[37%] max-w-[460px] aspect-square object-cover grayscale contrast-[1.08]'
        />
        <div className='flex-1 min-w-0'>
            <h2 className='display-heading section-title mb-7'>About</h2>
            <p className='max-w-[60ch]'>
                {about.text}
            </p>
        </div>
    </section>
  )
}

export default About
