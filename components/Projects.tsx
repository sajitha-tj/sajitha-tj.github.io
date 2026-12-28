"use client";

import React, { useEffect, useRef, useState } from 'react'
import { FiArrowUpRight } from 'react-icons/fi';
import { cn } from '@/utils/cn';
import type { Project } from '@/lib/data';

// Wait a moment before switching on hover, so that moving the mouse across
// the list towards the preview doesn't change the selected project.
const HOVER_DELAY_MS = 120;

// Matches the `lg:` breakpoint, where the preview and the list are side by side
const isSideBySide = () => window.matchMedia('(min-width: 1024px)').matches;

const Projects = ({ projects }: { projects: Project[] }) => {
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
      <div className='grid lg:grid-cols-[1.25fr_1fr] gap-x-10 gap-y-10 mt-9 items-start'>
        {/* preview */}
        <div className='min-w-0'>
          <div ref={previewRef} className='relative aspect-[16/10] overflow-hidden bg-ink scroll-mt-5'>
            {projects.map((project) => (
              <img
                key={project.name}
                src={project.image}
                alt={`${project.name} preview`}
                aria-hidden={project.name !== selected.name}
                loading='lazy'
                className={cn(
                  'absolute inset-0 w-full h-full',
                  project.showWholeImage ? 'object-contain' : 'object-cover',
                  project.name === selected.name ? 'opacity-100' : 'opacity-0'
                )}
              />
            ))}
          </div>
          <div aria-live='polite' className='flex flex-col sm:flex-row gap-x-8 gap-y-5 mt-6 sm:min-h-[170px]'>
            <p className='flex-1 min-w-0 text-xl leading-snug'>{selected.description}</p>
            <div className='sm:flex-none'>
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
            <li key={project.name}>
              <button
                type='button'
                aria-pressed={project.name === selected.name}
                onClick={() => handleClick(project)}
                onMouseEnter={() => handleHover(project)}
                onMouseLeave={cancelHover}
                className={cn(
                  'w-full flex items-center justify-between gap-4 px-3.5 py-[13px] text-left border-t border-neutral-600',
                  project.name === selected.name && 'bg-brand text-ink'
                )}
              >
                <span className='text-[clamp(20px,1.7vw,24px)] leading-[1.15] font-bold min-w-0'>{project.name}</span>
                <span className='flex-none text-base'>{project.category}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default Projects
