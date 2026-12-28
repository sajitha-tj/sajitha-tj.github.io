import React from 'react'
import { FiArrowUpRight } from 'react-icons/fi'
import { getData } from '@/lib/data'

const Resume = () => {
  const { experience, education, awards, skills, certifications } = getData().resume

  return (
    <section id='resume' className='page-gutter section-padding bg-white'>
        <h2 className='display-heading section-title mb-10'>Resume</h2>
        <ResumeRow title='Experience'>
            {experience.map((job) => (
                <ResumeItem key={job.company + job.period} heading={job.company} subHeading={job.role} period={job.period} large />
            ))}
        </ResumeRow>
        <ResumeRow title='Education'>
            {education.map((item) => <ResumeItem key={item.degree} heading={item.degree} subHeading={item.school} />)}
        </ResumeRow>
        <ResumeRow title='Awards'>
            {awards.map((award) => (
                <ResumeItem key={award.title} heading={award.title} subHeading={award.organizer} period={award.year} />
            ))}
        </ResumeRow>
        <ResumeRow title='Skills'>
            <div className='grid sm:grid-cols-2 gap-x-10 gap-y-6 pb-[18px]'>
                {skills.map((skill) => (
                    <div key={skill.name}>
                        <h4 className='text-[19px] font-bold'>{skill.name}</h4>
                        <p className='text-neutral-600'>{skill.items}</p>
                    </div>
                ))}
            </div>
        </ResumeRow>
        <ResumeRow title='Certifications'>
            {certifications.map((item) => (
                <ResumeItem key={item.name} heading={item.name} subHeading={item.issuer} link={item.link} />
            ))}
        </ResumeRow>
    </section>
  )
}

const ResumeRow = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <section className='border-t-2 border-ink pt-6 pb-[26px] grid md:grid-cols-[1fr_3.6fr] gap-x-10 gap-y-4'>
        <h3 className='text-[22px] leading-tight font-bold'>{title}</h3>
        <div className='min-w-0'>{children}</div>
    </section>
)

type ResumeItemProps = {
    heading: string;
    subHeading: string;
    period?: number | string;
    link?: string;
    large?: boolean;
}

const ResumeItem = ({ heading, subHeading, period, link, large }: ResumeItemProps) => (
    // the job periods are long, so on phones they go under the job instead of beside it
    <div className={`flex justify-between items-baseline gap-x-6 pb-[18px] ${large ? 'flex-col sm:flex-row' : ''}`}>
        <div className='min-w-0'>
            <h4 className={`font-bold leading-tight ${large ? 'text-[clamp(26px,2.8vw,38px)]' : 'text-[19px]'}`}>{heading}</h4>
            <p className='text-neutral-600'>{subHeading}</p>
        </div>
        {period && <p className='flex-none font-semibold'>{period}</p>}
        {link && (
            <a
                href={link}
                aria-label={`Verify ${heading}`}
                className='flex-none inline-flex items-center gap-1.5 py-2 font-semibold underline underline-offset-2 hover:no-underline'
                target='_blank'
            >
                Verify <FiArrowUpRight aria-hidden />
            </a>
        )}
    </div>
)

export default Resume
