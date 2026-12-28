"use client";

import React, { useEffect, useState } from 'react'
import { cn } from '@/utils/cn'

const CAPTION_SHOWN_MS = 2600

// Easter egg: in memory of the "i" key of my old keyboard. The caption is missing its last i on purpose.
const MemorialKey = ({ className }: { className?: string }) => {
  // Goes up with every press, so that the caption stays a while after the last one
  const [presses, setPresses] = useState(0)
  const [showCaption, setShowCaption] = useState(false)

  useEffect(() => {
    if (!presses) return
    setShowCaption(true)
    const timer = window.setTimeout(() => setShowCaption(false), CAPTION_SHOWN_MS)
    return () => window.clearTimeout(timer)
  }, [presses])

  return (
    <div className={cn('flex flex-col items-start', className)}>
        <p
            aria-live='polite'
            className={cn('mb-1 text-xs text-neutral-400 whitespace-nowrap transition-opacity duration-500 pointer-events-none', !showCaption && 'opacity-0')}
        >
            {showCaption || presses ? 'In memor\u00a0am' : ''}
        </p>
        {/* before: makes the small key easier to tap */}
        <button
            type='button'
            aria-label='A worn i key'
            onClick={() => setPresses((count) => count + 1)}
            className="group relative w-8 h-8 rounded-md bg-neutral-950 border border-neutral-600 touch-manipulation before:content-[''] before:absolute before:-inset-2"
        >
            <span className='absolute inset-x-0.5 top-0 bottom-1.5 flex items-center justify-center rounded bg-neutral-800 border-t border-neutral-600 text-sm font-semibold text-neutral-400 transition-transform duration-75 group-active:translate-y-1'>
                i
            </span>
        </button>
    </div>
  )
}

export default MemorialKey
