"use client";

import React, { useEffect, useRef, useState } from 'react'
import { cn } from '@/utils/cn'
import { runCommand, type AnswerHandler, type TerminalData, type TerminalLine } from './terminalCommands'

export const OPEN_TERMINAL_EVENT = 'open-terminal'

const WELCOME: TerminalLine[] = ['You found the secret terminal. Type help to look around.']

const isTilde = (key: string) => key === '~' || key === '`'

// Easter egg: a small terminal that drops down when you press ~, or tap the name in the hero five times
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

  useEffect(() => {
    const open = () => {
        if (dialogRef.current?.open) return
        // Drop any question it was still asking when it was last closed
        answerHandler.current = undefined
        setIsSecret(false)
        setInput('')
        dialogRef.current?.showModal()
        inputRef.current?.focus()
    }
    const handleKey = (event: KeyboardEvent) => {
        const isTyping = event.target instanceof HTMLElement && event.target.closest('input, textarea, [contenteditable]')
        if (!isTilde(event.key) || event.ctrlKey || event.metaKey || event.altKey || isTyping) return
        event.preventDefault()
        open()
    }
    window.addEventListener('keydown', handleKey)
    window.addEventListener(OPEN_TERMINAL_EVENT, open)
    return () => {
        window.removeEventListener('keydown', handleKey)
        window.removeEventListener(OPEN_TERMINAL_EVENT, open)
    }
  }, [])

  useEffect(() => {
    logRef.current?.scrollTo(0, logRef.current.scrollHeight)
  }, [lines])

  const close = () => dialogRef.current?.close()

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!input.trim()) return
    let cleared = false
    const run = answerHandler.current ?? runCommand
    const result = run(input, {
        data,
        close,
        clear: () => { cleared = true },
    })
    const output = Array.isArray(result) ? result : result.lines
    answerHandler.current = Array.isArray(result) ? undefined : result.onAnswer
    const newHistory = isSecret ? history : [...history, input]
    setLines(cleared ? output : [...lines, `$ ${isSecret ? '********' : input}`, ...output])
    setHistory(newHistory)
    setHistoryIndex(newHistory.length)
    setIsSecret(!Array.isArray(result) && !!result.secret)
    setInput('')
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

  // Clicking the page behind the terminal closes it, clicking inside goes back to the prompt
  const handleClick = (event: React.MouseEvent) => {
    if (event.target === dialogRef.current) close()
    else if (!window.getSelection()?.toString()) inputRef.current?.focus()
  }

  return (
    <dialog
        ref={dialogRef}
        aria-label='Terminal'
        onClick={handleClick}
        className='terminal m-0 w-full max-w-none h-[55dvh] max-h-[520px] p-0 bg-ink text-white border-b-4 border-brand font-mono text-base leading-relaxed backdrop:bg-black/50'
    >
        <div className='page-gutter h-full flex flex-col py-4'>
            <div className='flex-none flex justify-between items-center text-neutral-400'>
                <span className='truncate'>visitor@{data.name.split(' ')[0].toLowerCase()}: ~</span>
                <button type='button' onClick={close} className='h-11 px-3 -mr-3 hover:text-brand'>Close</button>
            </div>
            <div ref={logRef} role='log' className='flex-1 min-h-0 overflow-y-auto overscroll-contain whitespace-pre-wrap [overflow-wrap:anywhere]'>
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
            </div>
            <form onSubmit={handleSubmit} className='flex-none flex items-center gap-2 pt-3'>
                <span aria-hidden className='text-brand'>$</span>
                <input
                    ref={inputRef}
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    onKeyDown={handleInputKey}
                    aria-label={isSecret ? 'Password' : 'Type a command'}
                    autoCapitalize='none'
                    autoComplete='off'
                    autoCorrect='off'
                    spellCheck={false}
                    enterKeyHint='go'
                    // Not type='password', so that browsers don't offer to save it
                    className={cn('flex-1 min-w-0 h-11 bg-transparent outline-none caret-brand', isSecret && '[-webkit-text-security:disc]')}
                />
            </form>
        </div>
    </dialog>
  )
}

export default Terminal
