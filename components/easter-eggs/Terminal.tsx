"use client";

import React, { useEffect, useRef, useState } from 'react'
import { cn } from '@/utils/cn'
import { runCommand, type AnswerHandler, type DetailedResult, type TerminalData, type TerminalLine } from './terminalCommands'

export const OPEN_TERMINAL_EVENT = 'open-terminal'

const WELCOME: TerminalLine[] = ['You found the secret terminal. Type help to look around.']

const BROKEN_KEY = 'broken-key-shown'
const CHECKING_MS = 2200
const LINE_DELAY_MS = 220

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms))

const isTilde = (key: string) => key === '~' || key === '`'

// Easter egg: a small terminal in the corner of the screen that opens when you press ~, or tap the name in the hero five times
const Terminal = ({ data }: { data: TerminalData }) => {
  const [lines, setLines] = useState<TerminalLine[]>(WELCOME)
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState(0)
  const [isSecret, setIsSecret] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const logRef = useRef<HTMLDivElement>(null)
  const answerHandler = useRef<AnswerHandler>()
  // The text shown while a command is taking its time. Typing waits until it is done.
  const [checking, setChecking] = useState<string>()
  const [isBusy, setIsBusy] = useState(false)
  // Goes up when the terminal opens or closes, so that a slow answer from before is dropped
  const session = useRef(0)

  useEffect(() => {
    const open = () => {
        if (dialogRef.current?.open) return
        session.current++
        setChecking(undefined)
        setIsBusy(false)
        // Drop any question it was still asking when it was last closed
        answerHandler.current = undefined
        setIsSecret(false)
        setInput('')
        dialogRef.current?.show()
        inputRef.current?.focus()
    }
    const handleKey = (event: KeyboardEvent) => {
        if (event.key === 'Escape') dialogRef.current?.close()
        const isTyping = event.target instanceof HTMLElement && event.target.closest('input, textarea, [contenteditable]')
        if (!isTilde(event.key) || event.ctrlKey || event.metaKey || event.altKey || isTyping) return
        event.preventDefault()
        if (dialogRef.current?.open) dialogRef.current.close()
        else open()
    }
    // Keeps the terminal above the on-screen keyboard of a phone
    const viewport = window.visualViewport
    const handleViewport = () => {
        if (!viewport) return
        const covered = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)
        dialogRef.current?.style.setProperty('--covered', `${covered}px`)
        dialogRef.current?.style.setProperty('--visible', `${viewport.height}px`)
    }
    handleViewport()
    viewport?.addEventListener('resize', handleViewport)
    viewport?.addEventListener('scroll', handleViewport)
    window.addEventListener('keydown', handleKey)
    window.addEventListener(OPEN_TERMINAL_EVENT, open)
    return () => {
        window.removeEventListener('keydown', handleKey)
        window.removeEventListener(OPEN_TERMINAL_EVENT, open)
        viewport?.removeEventListener('resize', handleViewport)
        viewport?.removeEventListener('scroll', handleViewport)
    }
  }, [])

  useEffect(() => {
    logRef.current?.scrollTo(0, logRef.current.scrollHeight)
  }, [lines, checking])

  const close = () => dialogRef.current?.close()

  // Shows that something is being checked, then prints the lines one by one
  const printSlowly = async (text: string, slowLines: TerminalLine[]) => {
    const current = session.current
    setIsBusy(true)
    setChecking(text)
    await wait(CHECKING_MS)
    for (const line of slowLines) {
        if (session.current !== current) return
        setChecking(undefined)
        setLines((previous) => [...previous, line])
        await wait(LINE_DELAY_MS)
    }
    if (session.current === current) setIsBusy(false)
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!input.trim() || isBusy) return
    let cleared = false
    const run = answerHandler.current ?? runCommand
    const result = run(input, {
        data,
        close,
        clear: () => { cleared = true },
    })
    const details: DetailedResult = Array.isArray(result) ? { lines: result } : result
    const output = [...(details.before ?? []), ...(details.checking ? [] : details.lines)]
    answerHandler.current = details.onAnswer
    const newHistory = isSecret ? history : [...history, input]
    setLines(cleared ? output : [...lines, `$ ${isSecret ? '********' : input}`, ...output])
    setHistory(newHistory)
    setHistoryIndex(newHistory.length)
    setIsSecret(!!details.secret)
    setInput('')
    if (details.checking) printSlowly(details.checking, details.lines)
  }

  // The first i typed in a visit goes missing, like on my old keyboard
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { data: typed, isComposing } = event.nativeEvent as InputEvent
    if (typed?.toLowerCase() === 'i' && !isComposing && !isSecret && !wasKeyBroken()) {
        setLines([...lines, 'My laptop used to do this too. Press harder.'])
        return
    }
    setInput(event.target.value)
  }

  const handleInputKey = (event: React.KeyboardEvent) => {
    if (isTilde(event.key) && !input) {
        event.preventDefault()
        close()
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        event.preventDefault()
        const step = event.key === 'ArrowUp' ? -1 : 1
        const index = Math.min(Math.max(historyIndex + step, 0), history.length)
        setHistoryIndex(index)
        setInput(history[index] ?? '')
    }
  }

  // Clicking anywhere inside goes back to the prompt, unless some text was selected
  const handleClick = () => {
    if (!window.getSelection()?.toString()) inputRef.current?.focus()
  }

  return (
    <dialog
        ref={dialogRef}
        aria-label='Terminal'
        onClick={handleClick}
        className='terminal fixed z-50 m-0 left-auto top-auto right-3 sm:right-6 bottom-[calc(var(--covered,0px)+12px)] sm:bottom-[calc(var(--covered,0px)+24px)] w-[calc(100%-24px)] max-w-[480px] h-[340px] max-h-[calc(var(--visible,100dvh)-24px)] p-0 overflow-hidden rounded-lg border border-neutral-600 bg-ink text-white shadow-2xl font-mono text-[13px] leading-[1.6]'
    >
        <div className='h-full flex flex-col'>
            <div className='flex-none flex justify-between items-center pl-4 bg-neutral-800 text-neutral-300'>
                <span className='truncate'>visitor@{data.name.split(' ')[0].toLowerCase()}: ~</span>
                <button type='button' onClick={close} className='h-9 px-4 hover:text-brand'>Close</button>
            </div>
            <div ref={logRef} role='log' className='terminal-log flex-1 min-h-0 mr-1 pl-4 pr-3 pt-3 overflow-y-auto overscroll-contain whitespace-pre-wrap [overflow-wrap:anywhere]'>
                {lines.map((line, i) => typeof line === 'string' ? (
                    <p key={i} className={line.startsWith('$ ') ? 'mt-3 text-brand' : undefined}>{line || '\u00a0'}</p>
                ) : (
                    <p key={i}>
                        <a
                            href={line.href}
                            target={line.href.startsWith('/') ? undefined : '_blank'}
                            onClick={line.href.startsWith('/') ? close : undefined}
                            className='underline underline-offset-4 hover:text-brand'
                        >
                            {line.text}
                        </a>
                    </p>
                ))}
                {checking && <p className='terminal-dots'>{checking}</p>}
            </div>
            <form onSubmit={handleSubmit} className={cn('flex-none flex items-center gap-2 px-4', isBusy && 'opacity-0')}>
                <span aria-hidden className='text-brand'>$</span>
                <input
                    ref={inputRef}
                    value={input}
                    readOnly={isBusy}
                    onChange={handleChange}
                    onKeyDown={handleInputKey}
                    aria-label={isSecret ? 'Password' : 'Type a command'}
                    autoCapitalize='none'
                    autoComplete='off'
                    autoCorrect='off'
                    spellCheck={false}
                    enterKeyHint='go'
                    // Phones zoom in on text smaller than 16px, hence text-base.
                    // Not type='password', so that browsers don't offer to save it
                    className={cn('flex-1 min-w-0 h-10 bg-transparent outline-none caret-brand [@media(pointer:coarse)]:text-base', isSecret && '[-webkit-text-security:disc]')}
                />
            </form>
        </div>
    </dialog>
  )
}

// Remembers for the rest of the visit that the i went missing. Without storage it never does.
function wasKeyBroken() {
    try {
        const wasBroken = sessionStorage.getItem(BROKEN_KEY) !== null
        sessionStorage.setItem(BROKEN_KEY, 'yes')
        return wasBroken
    } catch {
        return true
    }
}

export default Terminal
