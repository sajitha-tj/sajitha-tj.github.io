"use client";

import React, { useEffect, useState } from 'react'
import { cn } from '@/utils/cn'
import { FACE_GLASSES, FACE_HAIR, FACE_SIZE } from '@/lib/face'
import { useSecretTaps } from './useSecretTaps'

const FACE_SHOWN_MS = 4500

// Easter egg: five quick clicks swap the photo for the face from the site's icon, which winks
const WinkingPhoto = ({ src, alt, className }: { src: string; alt: string; className?: string }) => {
  const [showFace, setShowFace] = useState(false)
  const handleTap = useSecretTaps(() => setShowFace(true))

  useEffect(() => {
    if (!showFace) return
    const timer = window.setTimeout(() => setShowFace(false), FACE_SHOWN_MS)
    return () => window.clearTimeout(timer)
  }, [showFace])

  return (
    <div onClick={handleTap} className={cn('relative touch-manipulation', className)}>
        <img src={src} alt={alt} className={cn('w-full h-full object-cover', showFace && 'invisible')} />
        {showFace && (
            <svg
                viewBox={`0 0 ${FACE_SIZE} ${FACE_SIZE}`}
                role='img'
                aria-label='A winking cartoon face with glasses'
                className='wink absolute inset-0 w-full h-full fill-ink'
            >
                <path d={FACE_HAIR} />
                <path d={FACE_GLASSES} fillRule='evenodd' />
                <circle cx='9' cy='22.6' r='1.3' />
                <circle cx='23' cy='22.6' r='1.3' className='wink-open' />
                <path d='M21.2 23.2Q23 21.2 24.8 23.2' className='wink-closed fill-none stroke-ink' strokeWidth='0.9' strokeLinecap='round' />
            </svg>
        )}
    </div>
  )
}

export default WinkingPhoto
