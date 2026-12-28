import HoopGame from '@/components/easter-eggs/HoopGame'
import { BackgroundBeams } from '@/components/ui/background-beams'
import React from 'react'

export default function NotFound() {
  return (
    <main className='w-full h-[100svh] min-h-[540px] bg-black text-white relative overflow-hidden'>
        <BackgroundBeams />
        <div className='page-gutter relative pt-8 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 z-10 pointer-events-none'>
            {/* the 404 itself is drawn by the game */}
            <h1 className='font-bold text-2xl sm:text-3xl'><span className='sr-only'>404: </span>Page Not Found!</h1>
            <a href="/" className='pointer-events-auto text-xs tracking-wider uppercase px-4 py-2 rounded border hover:bg-brand hover:text-ink transition-colors duration-200'>Back to Home</a>
        </div>
        <HoopGame />
    </main>
  )
}
