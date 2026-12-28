"use client";

import React, { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { cn } from '@/utils/cn'
import { FACE_GLASSES, FACE_HAIR, FACE_SIZE } from '@/lib/face'
import { useSecretTaps } from './useSecretTaps'

const FACE_SHOWN_MS = 4600

// A four-pointed star around 0,0
const STAR = 'M0-1C.12-.25 .25-.12 1 0C.25 .12 .12 .25 0 1C-.12 .25-.25 .12-1 0C-.25-.12-.12-.25 0-1Z'

const SPARKLE_COUNT = 18
// Spread around the centre, with every second and third star flying a different distance and in a different size
const SPARKLES = Array.from({ length: SPARKLE_COUNT }, (_, i) => {
    const angle = (i / SPARKLE_COUNT) * Math.PI * 2
    const distance = [12, 17, 14.5][i % 3]
    return {
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance,
        size: [1.7, 0.9, 1.3, 0.7][i % 4],
        delay: (i % 5) * 0.05,
        isWhite: i % 2 === 0,
    }
})

// Easter egg: five quick clicks turn the photo into the face from the site's icon, which puts on its glasses and winks
const WinkingPhoto = ({ src, alt, className }: { src: string; alt: string; className?: string }) => {
  const [showFace, setShowFace] = useState(false)
  // Goes up with every change, so that the sparkles start again
  const [changes, setChanges] = useState(0)
  const isCalm = useReducedMotion()

  const change = (toFace: boolean) => {
    setShowFace(toFace)
    setChanges((count) => count + 1)
  }
  const handleTap = useSecretTaps(() => change(true))

  useEffect(() => {
    if (!showFace) return
    const timer = window.setTimeout(() => change(false), FACE_SHOWN_MS)
    return () => window.clearTimeout(timer)
  }, [showFace])

  const photo = isCalm
    ? { opacity: showFace ? 0 : 1 }
    : showFace
        ? { clipPath: 'circle(0% at 50% 55%)', scale: 0.8, rotate: 14, transition: { duration: 0.5, ease: [0.6, 0, 0.8, 0.3] } }
        : { clipPath: 'circle(75% at 50% 50%)', scale: 1, rotate: 0, transition: { duration: 0.7, ease: [0.2, 0.8, 0.2, 1], delay: changes ? 0.3 : 0 } }

  const face = isCalm
    ? { opacity: showFace ? 1 : 0, scale: 1, rotate: 0, transition: { duration: 0, opacity: { duration: 0.4 } } }
    : showFace
        ? { scale: 1, rotate: 0, transition: { type: 'spring', stiffness: 170, damping: 13, delay: 0.38 } }
        : { scale: 0, rotate: 20, transition: { duration: 0.35, ease: [0.6, -0.3, 0.8, 0.3] } }

  const glasses = isCalm || showFace
    ? { y: 0, fillOpacity: 1, transition: { type: 'spring', stiffness: 210, damping: 14, delay: isCalm ? 0 : 0.85 } }
    : { y: -13, fillOpacity: 0, transition: { delay: 0.35, duration: 0 } }

  // Twinkles next to the glasses with the second wink
  const twinkle = showFace
    ? { scale: [0, 1, 0], rotate: [0, 45, 90], transition: { delay: 2.85, duration: 0.65 } }
    : { scale: 0, rotate: 0, transition: { duration: 0 } }

  return (
    <motion.div
        onClick={showFace ? undefined : handleTap}
        whileTap={isCalm || showFace ? undefined : { scale: 0.97 }}
        className={cn('relative touch-manipulation', className)}
    >
        <motion.img src={src} alt={alt} initial={false} animate={photo} className='w-full h-full object-cover' />

        <motion.div initial={false} animate={face} aria-hidden={!showFace} className='absolute inset-0 pointer-events-none'>
            <svg
                viewBox={`0 0 ${FACE_SIZE} ${FACE_SIZE}`}
                role='img'
                aria-label='A winking cartoon face with glasses'
                className={cn('w-full h-full fill-ink overflow-visible', showFace && 'wink')}
            >
                <path d={FACE_HAIR} />
                <circle cx='9' cy='22.6' r='1.3' />
                <circle cx='23' cy='22.6' r='1.3' className='wink-open' />
                <path d='M21.2 23.2Q23 21.2 24.8 23.2' className='wink-closed fill-none stroke-ink' strokeWidth='0.9' strokeLinecap='round' />
                <motion.path d={FACE_GLASSES} fillRule='evenodd' initial={false} animate={glasses} />
                <g transform='translate(30.5 17.5) scale(1.8)'>
                    <motion.path d={STAR} initial={false} animate={twinkle} className='fill-white' />
                </g>
            </svg>
        </motion.div>

        {changes > 0 && !isCalm && (
            <svg
                key={changes}
                viewBox={`${-FACE_SIZE / 2} ${-FACE_SIZE / 2} ${FACE_SIZE} ${FACE_SIZE}`}
                aria-hidden
                className='absolute inset-0 w-full h-full overflow-visible pointer-events-none'
            >
                {SPARKLES.map(({ x, y, size, delay, isWhite }, i) => (
                    <motion.path
                        key={i}
                        d={STAR}
                        className={isWhite ? 'fill-white' : 'fill-ink'}
                        initial={{ x: x * 0.25, y: y * 0.25, scale: 0, rotate: 0 }}
                        animate={{ x, y, scale: [0, size, 0], rotate: 120 }}
                        transition={{ duration: 0.95, delay: 0.2 + delay, ease: 'easeOut' }}
                    />
                ))}
            </svg>
        )}
    </motion.div>
  )
}

export default WinkingPhoto
