import RunnerGame from '@/components/easter-eggs/RunnerGame'
import { BackgroundBeams } from '@/components/ui/background-beams'
import React from 'react'

export default function NotFound() {
  return (
    <div className='page-gutter w-full min-h-screen bg-black text-white relative overflow-hidden flex flex-col justify-center py-12'>
        <main className='relative z-10'>
            <div className='flex flex-wrap items-center justify-center gap-x-6 gap-y-4 mb-14'>
                <h1 className='text-8xl sm:text-9xl font-bold'>404</h1>
                <div>
                    <p className='font-bold text-3xl'>Page Not Found!</p>
                    <a href="/" className='inline-block mt-2 text-xs tracking-wider uppercase px-4 py-1 rounded border hover:bg-brand hover:text-ink transition-colors duration-200'>Back to Home</a>
                </div>
            </div>
            <RunnerGame />
        </main>
        <BackgroundBeams />
    </div>
  )
}
