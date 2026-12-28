"use client";

import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

const PRESSES_NEEDED = 5
const MAX_PAUSE_MS = 1000
const FALL_MS = 900
const MISSING_MS = 4800
const LAST_NOTE_MS = 4500
// Also used in globals.css
const HIGHLIGHT_NAME = 'missing-i'

type Note = 'missing' | 'repaired'

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms))

// Easter egg: the "i" key of my old keyboard was broken. Pressing "i" five times makes every i on the page
// fall off, and a few seconds later they drop back in.
const BrokenKey = () => {
  const [note, setNote] = useState<Note>()
  const isRunning = useRef(false)

  useEffect(() => {
    let count = 0
    let last = 0
    let isGone = false

    const run = async () => {
        isRunning.current = true
        const isCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches

        const falling = isCalm ? undefined : moveLetters('fall')
        hideLetters()
        await wait(FALL_MS / 2)
        if (!isGone) setNote('missing')
        await falling
        if (!isGone) await wait(MISSING_MS)

        if (!isGone && !isCalm) await moveLetters('return')
        showLetters()
        if (!isGone) setNote('repaired')
        await wait(LAST_NOTE_MS)
        if (!isGone) setNote(undefined)
        isRunning.current = false
    }

    const handleKey = (event: KeyboardEvent) => {
        const isTyping = event.target instanceof HTMLElement && event.target.closest('input, textarea, [contenteditable]')
        if (event.key.toLowerCase() !== 'i' || event.repeat || event.ctrlKey || event.metaKey || event.altKey || isTyping) return
        // Browsers without this feature can't hide single letters
        if (isRunning.current || !('highlights' in CSS)) return
        const now = Date.now()
        count = now - last < MAX_PAUSE_MS ? count + 1 : 1
        last = now
        if (count === PRESSES_NEEDED) {
            count = 0
            run()
        }
    }

    window.addEventListener('keydown', handleKey)
    return () => {
        isGone = true
        showLetters()
        window.removeEventListener('keydown', handleKey)
    }
  }, [])

  return (
    <div role='status' data-keep-letters className='fixed z-[60] inset-x-4 top-6 flex justify-center pointer-events-none'>
        <AnimatePresence mode='wait'>
            {note && (
                <motion.p
                    key={note}
                    initial={{ opacity: 0, y: -16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.25 }}
                    className='px-5 py-3 bg-brand text-ink border-2 border-ink text-lg sm:text-xl font-bold whitespace-pre-wrap'
                >
                    {/* the gaps are the missing letters */}
                    {note === 'missing' ? 'Now you know how   l ved.' : (
                        <>
                            Now I can finally say it:{' '}
                            <motion.span
                                initial={{ opacity: 0, y: -28 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.9, type: 'spring', stiffness: 300, damping: 12 }}
                                className='inline-block'
                            >
                                i
                            </motion.span>
                            {' '}love you.
                        </>
                    )}
                </motion.p>
            )}
        </AnimatePresence>
    </div>
  )
}

// Every visible i, as ranges, so that the page itself doesn't have to change
function findLetters() {
    const letters: Range[] = []
    const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    while (texts.nextNode()) {
        const text = texts.currentNode as Text
        if (!text.parentElement || text.parentElement.closest('script, style, dialog, [data-keep-letters]')) continue
        for (const match of Array.from(text.data.matchAll(/i/gi))) {
            const range = document.createRange()
            range.setStart(text, match.index!)
            range.setEnd(text, match.index! + 1)
            letters.push(range)
        }
    }
    return letters
}

function hideLetters() {
    CSS.highlights.set(HIGHLIGHT_NAME, new Highlight(...findLetters()))
}

function showLetters() {
    if ('highlights' in CSS) CSS.highlights.delete(HIGHLIGHT_NAME)
}

// Animates copies of the letters that are on the screen, on a layer above the page
async function moveLetters(direction: 'fall' | 'return') {
    const layer = document.createElement('div')
    layer.setAttribute('aria-hidden', 'true')
    layer.dataset.keepLetters = ''
    layer.style.cssText = `position:absolute;left:0;top:0;width:100%;height:${document.documentElement.scrollHeight}px;overflow:hidden;pointer-events:none;z-index:50`

    const copies = findLetters().flatMap((range) => {
        const box = range.getBoundingClientRect()
        if (!box.width || box.bottom < 0 || box.top > window.innerHeight) return []
        const style = getComputedStyle(range.startContainer.parentElement!)
        const copy = document.createElement('span')
        copy.textContent = range.toString()
        Object.assign(copy.style, {
            position: 'absolute',
            left: `${box.left + window.scrollX}px`,
            top: `${box.top + window.scrollY}px`,
            lineHeight: `${box.height}px`,
            fontFamily: style.fontFamily,
            fontSize: style.fontSize,
            fontWeight: style.fontWeight,
            fontStretch: style.fontStretch,
            textTransform: style.textTransform,
            color: style.color,
        })
        layer.append(copy)
        return [copy]
    })
    document.body.append(layer)

    const animations = copies.map((copy) => {
        const turn = Math.random() * 240 - 120
        const delay = Math.random() * 300
        const start = { transform: 'none', opacity: 1 }
        return direction === 'fall'
            ? copy.animate(
                [start, { opacity: 1, offset: 0.6 }, { transform: `translateY(55vh) rotate(${turn}deg)`, opacity: 0 }],
                { duration: FALL_MS - 300, delay, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'both' }
            )
            : copy.animate(
                [
                    { transform: `translateY(-45vh) rotate(${turn}deg)`, opacity: 0, easing: 'cubic-bezier(.4,0,.8,.6)' },
                    { transform: 'none', opacity: 1, offset: 0.6, easing: 'ease-out' },
                    { transform: 'translateY(-.35em)', offset: 0.8, easing: 'ease-in' },
                    start,
                ],
                { duration: 800, delay, fill: 'both' }
            )
    })
    await Promise.allSettled(animations.map((animation) => animation.finished))
    // Leaves the copies for one more frame, so that the real letters are back before they go
    if (direction === 'return') requestAnimationFrame(() => requestAnimationFrame(() => layer.remove()))
    else layer.remove()
}

export default BrokenKey
