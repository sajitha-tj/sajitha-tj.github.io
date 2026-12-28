"use client";

import React, { forwardRef, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { cn } from '@/utils/cn'

// One for every click, then it starts again. The gaps are the letters that my old keyboard couldn't type.
const EPITAPHS = [
    'In memor am',
    '  love you',
    '  love you',
    'i love you.\np.s. got a new keyboard',
]
const LAST = EPITAPHS.length - 1

export const wobble = (stone: Element) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    stone.animate(
        [0, -7, 5, -3, 1, 0].map((angle) => ({ transform: `rotate(${angle}deg)` })),
        { duration: 450, easing: 'ease-out' }
    )
}

// Easter egg: the grave of the "i" key of my old keyboard. The ref is the stone, for the ball to bounce off.
const Tombstone = forwardRef<HTMLButtonElement, { className?: string }>(({ className }, ref) => {
  const [clicks, setClicks] = useState(0)
  const [isTalking, setIsTalking] = useState(false)
  const current = (clicks - 1) % EPITAPHS.length

  useEffect(() => {
    if (!clicks) return
    const timer = window.setTimeout(() => setIsTalking(false), current === LAST ? 5000 : 2800)
    return () => window.clearTimeout(timer)
  }, [clicks, current])

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    wobble(event.currentTarget)
    setClicks(clicks + 1)
    setIsTalking(true)
  }

  return (
    <div className={cn('w-11 sm:w-16', className)}>
        <div role='status' className='absolute left-0 bottom-full pb-2 text-sm sm:text-base font-semibold leading-snug whitespace-pre pointer-events-none'>
            <AnimatePresence mode='wait'>
                {isTalking && (
                    <motion.p key={clicks} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
                        {EPITAPHS[current]}
                    </motion.p>
                )}
            </AnimatePresence>
        </div>
        <button
            ref={ref}
            type='button'
            aria-label='Tombstone of the i key'
            onClick={handleClick}
            className='relative block w-full aspect-[64/76] origin-bottom touch-manipulation'
        >
            <svg viewBox='0 0 64 76' aria-hidden className='absolute inset-0 w-full h-full overflow-visible'>
                {/* the stone, with a darker edge on the right */}
                <path d='M2 76V32A30 30 0 0 1 62 32V76Z' className='fill-neutral-500' />
                <path d='M2 76V32A27 30 0 0 1 56 32V76Z' className='fill-neutral-200' />
                <path d='M12 58L17 63L15 69M46 20L42 25' fill='none' strokeWidth='1.5' strokeLinecap='round' className='stroke-neutral-400' />
                {/* a flower */}
                <path d='M56 76Q55 68 57 62M56 72Q61 71 62 67' fill='none' strokeWidth='1.8' strokeLinecap='round' className='stroke-ink' />
                <g className='fill-brand stroke-ink' strokeWidth='0.8'>
                    {[0, 72, 144, 216, 288].map((angle) => (
                        <ellipse key={angle} cx='57' cy='55.6' rx='2.7' ry='3.7' transform={`rotate(${angle} 57 60)`} />
                    ))}
                </g>
                <circle cx='57' cy='60' r='2.2' className='fill-ink' />
            </svg>
            <span aria-hidden className='absolute inset-y-0 left-0 w-[90%] flex flex-col items-center pt-[24%] leading-none text-neutral-700'>
                <span className='text-[8px] sm:text-[11px] font-bold tracking-widest'>RIP</span>
                <span className='mt-1 text-xl sm:text-3xl font-extrabold leading-none'>i</span>
            </span>
        </button>
    </div>
  )
})

Tombstone.displayName = 'Tombstone'

export default Tombstone
