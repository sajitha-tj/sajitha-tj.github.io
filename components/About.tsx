import React from 'react'

const About = () => {
  return (
    <section id='about' className='page-gutter bg-brand pt-[clamp(56px,6vw,88px)] flex flex-col md:flex-row gap-7 md:gap-14 md:items-end'>
        <img
            src='/images/my-photo.jpg'
            alt='Sajitha Jayawickrama, smiling, in glasses and a dark suit'
            className='w-full md:w-[37%] max-w-[460px] aspect-square object-cover grayscale contrast-[1.08]'
        />
        <div className='flex-1 min-w-0 pb-10'>
            <h2 className='display-heading section-title mb-7'>About</h2>
            <p className='text-[clamp(22px,2.4vw,32px)] leading-tight font-semibold'>
                Software engineer at Choreo Labs, focusing on agentic identities.
            </p>
            <p className='mt-5 max-w-[60ch]'>
                I graduated from the University of Moratuwa with a First Class BSc (Hons) in Engineering in Computer Science. I bring a well-rounded skill set as a developer with experience in both web and software development, complemented by my creative expertise as an experienced graphic designer. My passion drives me to continuously expand my knowledge, stay at the forefront of technology, and blend technical expertise with creativity to tackle complex challenges.
            </p>
        </div>
    </section>
  )
}

export default About
