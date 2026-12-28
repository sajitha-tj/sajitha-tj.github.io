"use client";

import React, { useEffect, useRef, useState } from 'react'
import { FACE_GLASSES, FACE_HAIR, FACE_SIZE } from '@/lib/face'

const HEIGHT = 200
const GROUND = HEIGHT - 12
const PLAYER = { x: 24, size: 40 }
const OBSTACLE_HEIGHT = 34
const GRAVITY = 2300
const JUMP_SPEED = 720
const START_SPEED = 250
// How much the player and the numbers may overlap before it counts as a hit
const FORGIVENESS = 7
const RESTART_DELAY_MS = 400
const BEST_SCORE_KEY = 'runner-best-score'

type Phase = 'ready' | 'running' | 'over'
type Obstacle = { x: number; width: number; text: string }

// Easter egg: jump over the 4s and 0s. Space, the up arrow, a click or a tap starts the game and jumps.
const RunnerGame = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [phase, setPhase] = useState<Phase>('ready')
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(0)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const hair = new Path2D(FACE_HAIR)
    const glasses = new Path2D(FACE_GLASSES)
    const fontFamily = getComputedStyle(canvas).fontFamily
    let width = 0
    let current: Phase = 'ready'
    let frame = 0
    let lastTime = 0
    let endedAt = 0
    let distance = 0
    let y = 0 // height of the player above the ground
    let velocity = 0
    let obstacles: Obstacle[] = []
    let nextGap = 0
    let bestScore = readBestScore()
    setBest(bestScore)

    const points = () => Math.floor(distance / 50)
    // Narrow screens show less of what is coming, so they get a lower top speed
    const speed = () => Math.min(START_SPEED + distance / 40, 560, Math.max(width * 0.95, START_SPEED))

    const draw = () => {
        ctx.clearRect(0, 0, width, HEIGHT)
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, GROUND, width, 2)

        ctx.font = `800 ${OBSTACLE_HEIGHT * 1.37}px ${fontFamily}`
        obstacles.forEach(({ x, text }) => ctx.fillText(text, x, GROUND))

        ctx.save()
        ctx.translate(PLAYER.x, GROUND - PLAYER.size - y)
        ctx.scale(PLAYER.size / FACE_SIZE, PLAYER.size / FACE_SIZE)
        ctx.fillStyle = '#ffd60a'
        ctx.beginPath()
        ctx.roundRect(0, 0, FACE_SIZE, FACE_SIZE, 6)
        ctx.fill()
        ctx.fillStyle = '#0a0a0a'
        ctx.fill(hair)
        ctx.fill(glasses, 'evenodd')
        ctx.restore()
    }

    const addObstacle = () => {
        const text = ['4', '0', '4', '0', '40', '404'][Math.floor(Math.random() * (distance > 4000 ? 6 : 4))]
        ctx.font = `800 ${OBSTACLE_HEIGHT * 1.37}px ${fontFamily}`
        obstacles.push({ x: width, width: ctx.measureText(text).width, text })
        // Always leaves enough time to land and jump again
        nextGap = speed() * (0.95 + Math.random() * 0.9)
    }

    const isHit = ({ x, width: obstacleWidth }: Obstacle) =>
        x + FORGIVENESS < PLAYER.x + PLAYER.size &&
        x + obstacleWidth - FORGIVENESS > PLAYER.x &&
        y < OBSTACLE_HEIGHT - FORGIVENESS

    const step = (time: number) => {
        // Long pauses, such as a hidden tab, count as one short frame
        const seconds = Math.min((time - lastTime) / 1000, 1 / 30)
        lastTime = time

        const moved = speed() * seconds
        distance += moved
        velocity -= GRAVITY * seconds
        y = Math.max(0, y + velocity * seconds)
        obstacles.forEach((obstacle) => { obstacle.x -= moved })
        obstacles = obstacles.filter(({ x, width: obstacleWidth }) => x + obstacleWidth > 0)
        nextGap -= moved
        if (nextGap <= 0) addObstacle()

        setScore(points())
        draw()
        if (obstacles.some(isHit)) end(time)
        else frame = requestAnimationFrame(step)
    }

    const start = () => {
        distance = y = velocity = 0
        obstacles = []
        nextGap = width * 0.3
        lastTime = performance.now()
        current = 'running'
        setPhase('running')
        frame = requestAnimationFrame(step)
    }

    const end = (time: number) => {
        endedAt = time
        current = 'over'
        bestScore = Math.max(bestScore, points())
        saveBestScore(bestScore)
        setBest(bestScore)
        setPhase('over')
    }

    const press = () => {
        if (current === 'running') {
            if (y === 0) velocity = JUMP_SPEED
        } else if (current === 'ready' || performance.now() - endedAt > RESTART_DELAY_MS) {
            start()
        }
    }

    const handleKey = (event: KeyboardEvent) => {
        if (event.key !== ' ' && event.key !== 'ArrowUp') return
        if (event.target instanceof HTMLElement && event.target.closest('a, button, input, dialog')) return
        event.preventDefault()
        if (!event.repeat) press()
    }

    const resize = () => {
        width = canvas.clientWidth
        const scale = window.devicePixelRatio || 1
        canvas.width = Math.round(width * scale)
        canvas.height = Math.round(HEIGHT * scale)
        ctx.setTransform(scale, 0, 0, scale, 0, 0)
        draw()
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('keydown', handleKey)
    canvas.addEventListener('pointerdown', press)
    return () => {
        cancelAnimationFrame(frame)
        window.removeEventListener('resize', resize)
        window.removeEventListener('keydown', handleKey)
        canvas.removeEventListener('pointerdown', press)
    }
  }, [])

  return (
    <div>
        <div className='flex flex-wrap justify-between gap-x-6 gap-y-1 text-sm text-neutral-300'>
            <p aria-live='polite'>
                {phase === 'ready' && 'Lost anyway? Press space or tap to play.'}
                {phase === 'running' && 'Jump!'}
                {phase === 'over' && `Caught by a 404 with ${score} points. Press space or tap to try again.`}
            </p>
            <p className='tabular-nums'>Score {score} / Best {best}</p>
        </div>
        <canvas
            ref={canvasRef}
            role='img'
            aria-label='A small game: jump over the numbers'
            className='block w-full mt-3 cursor-pointer select-none touch-manipulation'
            style={{ height: HEIGHT }}
        />
    </div>
  )
}

// Reading or saving can fail when the browser blocks storage. The game works without it.
function readBestScore() {
    try {
        return Number(localStorage.getItem(BEST_SCORE_KEY)) || 0
    } catch {
        return 0
    }
}

function saveBestScore(score: number) {
    try {
        localStorage.setItem(BEST_SCORE_KEY, String(score))
    } catch {}
}

export default RunnerGame
