"use client";

import React, { useEffect, useRef, useState } from 'react'
import { FiArrowUpRight } from 'react-icons/fi';
import { cn } from '@/utils/cn';

type Project = {
  id: number;
  name: string;
  category: string;
  description: string;
  tech: string;
  thumbnail: string;
  link: string;
  // for screenshots that should be shown whole instead of cropped to fill the preview
  contain?: boolean;
};

// Wait a moment before switching on hover, so that moving the mouse across
// the list towards the preview doesn't change the selected project.
const HOVER_DELAY_MS = 120;

// Matches the `lg:` breakpoint, where the preview and the list are side by side
const isSideBySide = () => window.matchMedia('(min-width: 1024px)').matches;

const Projects = () => {
  const [selected, setSelected] = useState<Project>(projects[0]);
  const previewRef = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<number>();

  const cancelHover = () => window.clearTimeout(hoverTimer.current);

  useEffect(() => cancelHover, []);

  const handleHover = (project: Project) => {
    cancelHover();
    if (!isSideBySide()) return;
    hoverTimer.current = window.setTimeout(() => setSelected(project), HOVER_DELAY_MS);
  };

  const handleClick = (project: Project) => {
    cancelHover();
    setSelected(project);
    // On small screens the preview sits above the list and can be off screen
    if (!isSideBySide()) previewRef.current?.scrollIntoView({ block: 'nearest' });
  };

  return (
    <section id='projects' className='page-gutter section-padding bg-ink text-white'>
      <h2 className='display-heading section-title'>Projects</h2>
      <div className='grid lg:grid-cols-[1.25fr_1fr] gap-x-14 gap-y-10 mt-9 items-start'>
        {/* preview */}
        <div className='min-w-0'>
          <div ref={previewRef} className='relative aspect-[16/10] overflow-hidden bg-ink scroll-mt-5'>
            {projects.map((project) => (
              <img
                key={project.id}
                src={project.thumbnail}
                alt={`${project.name} preview`}
                aria-hidden={project.id !== selected.id}
                loading='lazy'
                className={cn(
                  'absolute inset-0 w-full h-full',
                  project.contain ? 'object-contain' : 'object-cover',
                  project.id === selected.id ? 'opacity-100' : 'opacity-0'
                )}
              />
            ))}
          </div>
          <div aria-live='polite' className='flex flex-col sm:flex-row gap-x-8 gap-y-5 mt-6 sm:min-h-[170px]'>
            <p className='sm:flex-[2] min-w-0 text-xl leading-snug'>{selected.description}</p>
            <div className='sm:flex-1 min-w-[170px]'>
              <p className='text-neutral-300'>{selected.tech}</p>
              <a
                href={selected.link}
                className='inline-flex items-center gap-2 mt-3 px-[18px] py-3 bg-brand text-ink font-bold hover:bg-white transition-colors duration-100'
                target='_blank'
              >
                View on {selected.link.includes('behance') ? 'Behance' : 'GitHub'}
                <FiArrowUpRight aria-hidden />
              </a>
            </div>
          </div>
        </div>
        {/* list */}
        <ul className='min-w-0 border-b border-neutral-600'>
          {projects.map((project) => (
            <li key={project.id}>
              <button
                type='button'
                aria-pressed={project.id === selected.id}
                onClick={() => handleClick(project)}
                onMouseEnter={() => handleHover(project)}
                onMouseLeave={cancelHover}
                className={cn(
                  'w-full flex items-center justify-between gap-4 px-3.5 py-[13px] text-left border-t border-neutral-600',
                  project.id === selected.id && 'bg-brand text-ink'
                )}
              >
                <span className='text-[clamp(21px,2vw,27px)] leading-[1.15] font-bold min-w-0'>{project.name}</span>
                <span className='flex-none text-base'>{project.category}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

const projects: Project[] = [
  {
    id: 1,
    name: 'PosturePulse',
    category: 'Web',
    description: 'An AI-based physiotherapy assistant that provides real-time feedback and personalized exercise programs to help users improve their posture and alleviate pain.',
    tech: 'React, JavaScript',
    thumbnail: '/images/projects/posturepulse-image.png',
    link: 'https://github.com/TeamRedshifts/posture-pulse-frontend',
  },
  {
    id: 2,
    name: 'Stride Mobile App UI',
    category: 'Design',
    description: 'A mobile-first solution simplifying interplanetary travel booking. Team BrainLeftException\'s entry for TechTriathlon 2023, securing 1st runners-up position.',
    tech: 'Figma',
    thumbnail: '/images/projects/stride-image.png',
    link: 'https://www.behance.net/gallery/203682013/Stride-TechTriathlon-2023-1st-Runners-Up',
  },
  {
    id: 3,
    name: 'HRM-Portal',
    category: 'Web',
    description: 'A Human Resource Management System designed to streamline employee data management, leave tracking, and reporting for organizations.',
    tech: 'React, MUI, JavaScript',
    thumbnail: '/images/projects/hrmportal-image.png',
    link: 'https://github.com/DBMS-group-11/HRM-Portal/',
  },
  {
    id: 4,
    name: 'MoraXtreme Flyer Designs',
    category: 'Design',
    description: 'Flyers for Moraxtreme, a competition organized by the IEEE Computer Society student branch at University of Moratuwa.',
    tech: 'Photoshop',
    thumbnail: '/images/projects/moraxtreme-image.png',
    link: 'https://www.behance.net/gallery/186386099/Moraxtreme-Flyer-Designs',
  },
  {
    id: 5,
    name: 'Shellify',
    category: 'Software',
    description: 'A terminal-based application that lets you download and play Spotify playlists and albums directly from your terminal.',
    tech: 'Python',
    thumbnail: '/images/projects/shellify-image.png',
    link: 'https://github.com/sajitha-tj/shellify',
    contain: true,
  },
  {
    id: 6,
    name: 'theOWL',
    category: 'Scripts',
    description: 'A bash script designed to help ensure continued access to a Linux-based target system by establishing multiple backdoor mechanisms.',
    tech: 'Bash',
    thumbnail: '/images/projects/theOWL-image.png',
    link: 'https://github.com/sajitha-tj/theOWL',
    contain: true,
  },
  {
    id: 7,
    name: 'Manaru Logo Designs',
    category: 'Design',
    description: 'Manaruu\'s identity through the logo design, where the Sinhala letter ‘ම’ intertwines with modern photography.',
    tech: 'Photoshop, Illustrator',
    thumbnail: '/images/projects/manaru-image.png',
    link: 'https://www.behance.net/gallery/195706909/MANARUU-Logo-Design',
  },
  {
    id: 8,
    name: 'Hotel Reservation System',
    category: 'Software',
    description: 'Registers new guests, reserves rooms for them and calculates the bill on check-out. Hotel crew can log in to make changes.',
    tech: 'Java',
    thumbnail: '/images/projects/hotel-management-image.png',
    link: 'https://github.com/sajitha-tj/Hotel-Reservation-System',
  },
  {
    id: 9,
    name: 'B\'Day Post Generator',
    category: 'Scripts',
    description: 'A simple Python program used to generate birthday wish flyers for the members of Sasnaka Sansada.',
    tech: 'Python',
    thumbnail: '/images/projects/bdaypost-image.png',
    link: 'https://github.com/sajitha-tj/b-day-post-generator',
  },
]

export default Projects
