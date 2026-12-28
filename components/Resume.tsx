import React from 'react'
import { FiArrowUpRight } from 'react-icons/fi'

const Resume = () => {
  return (
    <section id='resume' className='page-gutter section-padding bg-white'>
        <h2 className='display-heading section-title mb-10'>Resume</h2>
        <ResumeRow title='Experience'>
            {experience.map((item) => <ResumeItem key={item.period} {...item} large />)}
        </ResumeRow>
        <ResumeRow title='Education'>
            {education.map((item) => <ResumeItem key={item.heading} {...item} />)}
        </ResumeRow>
        <ResumeRow title='Awards'>
            {awards.map((item) => <ResumeItem key={item.heading} {...item} />)}
        </ResumeRow>
        <ResumeRow title='Skills'>
            <div className='grid sm:grid-cols-2 gap-x-10 gap-y-6 pb-[18px]'>
                {skills.map((item) => (
                    <div key={item.heading}>
                        <h4 className='text-[19px] font-bold'>{item.heading}</h4>
                        <p className='text-neutral-600'>{item.subHeading}</p>
                    </div>
                ))}
            </div>
        </ResumeRow>
        <ResumeRow title='Certifications'>
            {certifications.map((item) => <ResumeItem key={item.heading} {...item} />)}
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

type ResumeItemData = {
    heading: string;
    subHeading: string;
    period?: string;
    link?: string;
}

const ResumeItem = ({ heading, subHeading, period, link, large }: ResumeItemData & { large?: boolean }) => (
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

const experience: ResumeItemData[] = [
    {
        heading: 'Choreo Labs (formerly WSO2)',
        subHeading: 'Software Engineer',
        period: 'Jul 2026 - Present',
    },
    {
        heading: 'University of Moratuwa',
        subHeading: 'Teaching Assistant, Computer Networks (Part-time)',
        period: 'Jan 2026 - Jun 2026',
    },
    {
        heading: 'Concolabs',
        subHeading: 'Software Engineer (Part-time)',
        period: 'Jun 2025 - Dec 2025',
    },
    {
        heading: 'University of Moratuwa',
        subHeading: 'Teaching Assistant, Data Communication and Networking (Part-time)',
        period: 'Jul 2025 - Oct 2025',
    },
    {
        heading: 'WSO2',
        subHeading: 'Software Engineer Intern',
        period: 'Dec 2024 - May 2025',
    },
]

const education: ResumeItemData[] = [
    {
        heading: 'BSc (Hons) in Engineering in Computer Science, First Class',
        subHeading: 'University of Moratuwa',
    },
    {
        heading: 'G.C.E. Advanced Level',
        subHeading: 'Mahinda College - Galle',
    },
]

const awards: ResumeItemData[] = [
    {
        heading: '2nd Runners Up, Bashaway',
        subHeading: 'SLIIT FOSS Community',
        period: '2024',
    },
    {
        heading: '2nd Runners Up, Brainstorm',
        subHeading: 'IEEE EMBS of UoM',
        period: '2024',
    },
    {
        heading: 'Runners Up, TechTriathlon',
        subHeading: 'Rootcode Sri Lanka',
        period: '2023',
    },
    {
        heading: 'Best Responsive Team, Genesiz',
        subHeading: 'ERIC KDU',
        period: '2023',
    },
    {
        heading: 'Semifinalist, HackX',
        subHeading: 'University of Kelaniya',
        period: '2022',
    },
]

const skills: ResumeItemData[] = [
    {
        heading: 'Programming languages',
        subHeading: 'Python, Java, Javascript, HTML, CSS, C++',
    },
    {
        heading: 'Web development',
        subHeading: 'React.js, Next.js, TailwindCSS, Bootstrap',
    },
    {
        heading: 'Cybersecurity tools',
        subHeading: 'Nmap, Burp Suite, Wireshark, Hydra, etc.',
    },
    {
        heading: 'Graphic design',
        subHeading: 'Adobe Photoshop, Adobe Illustrator, Figma',
    },
]

const certifications: ResumeItemData[] = [
    {
        heading: 'Connect and Protect: Networks and Network Security',
        subHeading: 'Google (Coursera)',
        link: 'https://coursera.org/verify/RMHSS783AG2N',
    },
    {
        heading: 'Play It Safe: Manage Security Risks',
        subHeading: 'Google (Coursera)',
        link: 'https://www.coursera.org/verify/RNFFXY7SR7R5',
    },
    {
        heading: 'Foundations of Cybersecurity',
        subHeading: 'Google (Coursera)',
        link: 'https://www.coursera.org/verify/7J5HUKUZ2YHS',
    },
    {
        heading: 'Javascript (Intermediate)',
        subHeading: 'HackerRank',
        link: 'https://www.hackerrank.com/certificates/39d9442fde83',
    },
    {
        heading: 'Python (Basic)',
        subHeading: 'HackerRank',
        link: 'https://www.hackerrank.com/certificates/001140af2c0c',
    },
    {
        heading: 'Comprehensive Master Java Developer',
        subHeading: 'Institute of Java & Software Engineering (IJSE)',
    },
]

export default Resume
