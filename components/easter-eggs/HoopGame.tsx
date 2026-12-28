"use client";

import React, { useEffect, useRef, useState } from 'react'

const FLIGHT_SECONDS = 0.75
// A ball that reaches the 404 looks this much smaller than in your hand
const FAR_SCALE = 0.55
// Dragging the ball this far straight down (or up) sends it to the middle of the 0
const PERFECT_PULL = 85
const MIN_PULL = 14
const MAX_PULL = 125
// After this many baskets in a row the 404 starts to move
const SWAY_FROM_STREAK = 3
const BEST_STREAK_KEY = 'hoop-best-streak'

const WHITE = '#ffffff'
const YELLOW = '#ffd60a'
const BLACK = '#0a0a0a'
const ORANGE = '#f27b2c'

type Point = { x: number; y: number }
type Shot = {
    // depth goes from 0 (in your hand) to 1 (at the 404), and past 1 behind it
    depth: number;
    depthSpeed: number;
    velocity: Point;
    gravity: number;
    arrived: boolean;
}

// Easter egg: the 0 of the 404 is a hoop. Drag the ball back and let go to shoot it through.
const HoopGame = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [message, setMessage] = useState('Drag the ball back, let go, hit the 0.')
  const [streak, setStreak] = useState(0)
  const [best, setBest] = useState(0)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const fontFamily = getComputedStyle(canvas).fontFamily
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 0
    let height = 0
    // Sizes of the 404, worked out in resize()
    let digitHeight = 0
    let fontSize = 0
    let fourWidth = 0
    let hoop = { x: 0, y: 0, outerX: 0, outerY: 0, ring: 0 }
    let radius = 0

    let home: Point = { x: 0, y: 0 }
    let homeOffset = 0 // where the ball starts, from -1 (left) to 1 (right)
    let ball: Point = { x: 0, y: 0 }
    let spin = 0
    let pull: Point | null = null
    let grabbedAt: Point = { x: 0, y: 0 }
    let shot: Shot | null = null
    let streakNow = 0
    let bestStreak = readBestStreak()
    let swayTime = 0
    let flash = 0 // seconds left of the yellow flash after a basket
    let frame = 0
    let lastTime = 0
    setBest(bestStreak)

    const isSwaying = () => !calm && streakNow >= SWAY_FROM_STREAK
    const hoopX = () => hoop.x + Math.sin(swayTime * 1.6) * Math.min(width * 0.06, 70)

    const placeBall = () => {
        home = { x: width / 2 + homeOffset * Math.min(width * 0.2, 180), y: height - Math.max(130, radius * 2.6) }
        ball = { ...home }
        spin = 0
    }

    // Where a pull sends the ball. Pulling back and pushing towards the 404 both work.
    const targetOf = (from: Point): Point => {
        const power = (home.y - hoop.y) / PERFECT_PULL
        const direction = from.y >= 0 ? -1 : 1
        return { x: home.x + from.x * direction * power, y: home.y + from.y * direction * power }
    }

    // The speeds that make the ball fly in an arc and arrive at the target after FLIGHT_SECONDS
    const launchFrom = (start: Point, target: Point) => {
        const arc = (home.y - hoop.y) * 0.22
        const gravity = (8 * arc) / FLIGHT_SECONDS ** 2
        return {
            gravity,
            velocity: {
                x: (target.x - start.x) / FLIGHT_SECONDS,
                y: (target.y - start.y - 4 * arc) / FLIGHT_SECONDS,
            },
        }
    }

    const drawBall = (scale: number) => {
        const r = radius * scale
        ctx.save()
        ctx.translate(ball.x, ball.y)
        ctx.rotate(spin)
        ctx.beginPath()
        ctx.arc(0, 0, r, 0, Math.PI * 2)
        ctx.fillStyle = ORANGE
        ctx.fill()
        ctx.clip()
        ctx.strokeStyle = BLACK
        ctx.lineWidth = Math.max(1.5, r * 0.07)
        ctx.beginPath()
        ctx.moveTo(-r, 0)
        ctx.lineTo(r, 0)
        ctx.moveTo(0, -r)
        ctx.lineTo(0, r)
        ctx.stroke()
        for (const side of [-1, 1]) {
            ctx.beginPath()
            ctx.arc(side * r * 1.25, 0, r * 0.85, 0, Math.PI * 2)
            ctx.stroke()
        }
        ctx.restore()
    }

    const draw404 = () => {
        const x = hoopX()
        const gap = digitHeight * 0.1
        ctx.fillStyle = WHITE
        ctx.font = `800 ${fontSize}px ${fontFamily}`
        ctx.fillText('4', x - hoop.outerX - gap - fourWidth, hoop.y + digitHeight / 2)
        ctx.fillText('4', x + hoop.outerX + gap, hoop.y + digitHeight / 2)

        ctx.lineWidth = hoop.ring
        ctx.strokeStyle = flash > 0 ? YELLOW : WHITE
        ctx.beginPath()
        ctx.ellipse(x, hoop.y, hoop.outerX - hoop.ring / 2, hoop.outerY - hoop.ring / 2, 0, 0, Math.PI * 2)
        ctx.stroke()
        // the rim
        ctx.lineWidth = Math.max(3, hoop.ring * 0.18)
        ctx.strokeStyle = YELLOW
        ctx.beginPath()
        ctx.ellipse(x, hoop.y, hoop.outerX - hoop.ring, hoop.outerY - hoop.ring, 0, 0, Math.PI * 2)
        ctx.stroke()
    }

    // Dots along the first half of the flight
    const drawAim = () => {
        if (!pull || Math.hypot(pull.x, pull.y) < MIN_PULL) return
        const { velocity, gravity } = launchFrom(ball, targetOf(pull))
        ctx.fillStyle = YELLOW
        for (let i = 1; i <= 8; i++) {
            const t = (i / 8) * FLIGHT_SECONDS * 0.55
            ctx.beginPath()
            ctx.arc(ball.x + velocity.x * t, ball.y + velocity.y * t + (gravity * t * t) / 2, 5 - i * 0.35, 0, Math.PI * 2)
            ctx.fill()
        }
    }

    const draw = () => {
        ctx.clearRect(0, 0, width, height)
        const depth = shot?.depth ?? 0
        const scale = Math.max(1 - (1 - FAR_SCALE) * depth, 0.3)
        if (depth > 1) {
            drawBall(scale)
            draw404()
        } else {
            draw404()
            drawAim()
            drawBall(scale)
        }
    }

    const finishShot = (scored: boolean, text: string) => {
        streakNow = scored ? streakNow + 1 : 0
        if (scored) flash = 0.5
        if (streakNow > bestStreak) {
            bestStreak = streakNow
            saveBestStreak(bestStreak)
            setBest(bestStreak)
        }
        setStreak(streakNow)
        setMessage(text)
    }

    // Decides what happens when the ball reaches the 404
    const arrive = (current: Shot) => {
        current.arrived = true
        const dx = ball.x - hoopX()
        const dy = ball.y - hoop.y
        const farRadius = radius * FAR_SCALE
        const isInside = (radiusX: number, radiusY: number) => (dx / radiusX) ** 2 + (dy / radiusY) ** 2 <= 1

        // Touching the rim a little still counts
        const slack = farRadius * 0.6
        if (isInside(hoop.outerX - hoop.ring - slack, hoop.outerY - hoop.ring - slack)) {
            finishShot(true, streakNow + 1 === SWAY_FROM_STREAK && !calm ? 'Swish! Now try a moving one.' : 'Swish!')
            current.velocity = { x: current.velocity.x * 0.2, y: Math.min(current.velocity.y, 0) * 0.2 }
            return
        }

        const hitsZero = isInside(hoop.outerX + farRadius / 2, hoop.outerY + farRadius / 2)
        const hitsFour =
            Math.abs(dy) < digitHeight / 2 + farRadius / 2 &&
            Math.abs(dx) < hoop.outerX + digitHeight * 0.1 + fourWidth + farRadius / 2
        if (hitsZero || hitsFour) {
            finishShot(false, hitsZero ? 'Off the rim. So close!' : 'That is a 4. The hoop is the 0.')
            current.depth = 1
            current.depthSpeed *= -0.45
            current.velocity = { x: dx * 1.6, y: -Math.abs(current.velocity.y) * 0.3 - 120 }
            return
        }
        finishShot(false, 'Air ball! Try again.')
    }

    const step = (time: number) => {
        // Long pauses, such as a hidden tab, count as one short frame
        const seconds = Math.min((time - lastTime) / 1000, 1 / 30)
        lastTime = time
        flash = Math.max(0, flash - seconds)
        if (isSwaying()) swayTime += seconds
        else if (!shot) swayTime = 0

        if (shot) {
            ball.x += shot.velocity.x * seconds
            ball.y += shot.velocity.y * seconds + (shot.gravity * seconds * seconds) / 2
            shot.velocity.y += shot.gravity * seconds
            shot.depth += shot.depthSpeed * seconds
            spin += shot.velocity.x * seconds * 0.01 + seconds * 3
            if (!shot.arrived && shot.depth >= 1) arrive(shot)
            if (shot.arrived && ball.y > height + radius) {
                shot = null
                // A new spot after each basket, the same one again after a miss
                if (streakNow > 0) homeOffset = Math.random() * 2 - 1
                placeBall()
            }
        }

        draw()
        frame = shot || pull || flash > 0 || isSwaying() ? requestAnimationFrame(step) : 0
    }

    const animate = () => {
        if (frame) return
        lastTime = performance.now()
        frame = requestAnimationFrame(step)
    }

    const pointOf = ({ clientX, clientY }: { clientX: number; clientY: number }): Point => {
        const box = canvas.getBoundingClientRect()
        return { x: clientX - box.left, y: clientY - box.top }
    }

    const isNearHome = (point: Point) =>
        Math.hypot(point.x - home.x, point.y - home.y) < Math.max(radius * 1.4, 44)

    const isOnBall = (point: Point) => !shot && isNearHome(point)

    const handleDown = (event: PointerEvent) => {
        const point = pointOf(event)
        if (pull || !isOnBall(point)) return
        canvas.setPointerCapture(event.pointerId)
        grabbedAt = point
        pull = { x: 0, y: 0 }
        animate()
    }

    const handleMove = (event: PointerEvent) => {
        const point = pointOf(event)
        if (!pull) {
            canvas.style.cursor = isOnBall(point) ? 'grab' : ''
            return
        }
        canvas.style.cursor = 'grabbing'
        const x = point.x - grabbedAt.x
        const y = point.y - grabbedAt.y
        const limit = Math.min(1, MAX_PULL / (Math.hypot(x, y) || 1))
        pull = { x: x * limit, y: y * limit }
        ball = { x: home.x + pull.x, y: home.y + pull.y }
    }

    const handleUp = () => {
        if (!pull) return
        canvas.style.cursor = ''
        if (Math.hypot(pull.x, pull.y) < MIN_PULL) {
            ball = { ...home }
        } else {
            shot = { ...launchFrom(ball, targetOf(pull)), depth: 0, depthSpeed: 1 / FLIGHT_SECONDS, arrived: false }
        }
        pull = null
    }

    const handleCancel = () => {
        pull = null
        ball = { ...home }
    }

    // Stops the page from scrolling while the ball is dragged. Touches elsewhere still scroll.
    const handleTouch = (event: TouchEvent) => {
        if (pull || isNearHome(pointOf(event.touches[0]))) event.preventDefault()
    }

    const resize = () => {
        width = canvas.clientWidth
        height = canvas.clientHeight
        const pixels = window.devicePixelRatio || 1
        canvas.width = Math.round(width * pixels)
        canvas.height = Math.round(height * pixels)
        ctx.setTransform(pixels, 0, 0, pixels, 0, 0)

        digitHeight = Math.min(height * 0.36, (width - 40) / 3.1)
        ctx.font = `800 100px ${fontFamily}`
        fontSize = (digitHeight / ctx.measureText('4').actualBoundingBoxAscent) * 100
        ctx.font = `800 ${fontSize}px ${fontFamily}`
        fourWidth = ctx.measureText('4').width
        hoop = { x: width / 2, y: height * 0.42, outerX: digitHeight * 0.48, outerY: digitHeight * 0.5, ring: digitHeight * 0.17 }
        radius = Math.min(Math.max(digitHeight * 0.2, 26), 52)

        shot = null
        pull = null
        placeBall()
        draw()
    }

    resize()
    // The digits are measured again once the site's font is there
    document.fonts.ready.then(resize)
    window.addEventListener('resize', resize)
    canvas.addEventListener('pointerdown', handleDown)
    canvas.addEventListener('pointermove', handleMove)
    canvas.addEventListener('pointerup', handleUp)
    canvas.addEventListener('pointercancel', handleCancel)
    canvas.addEventListener('touchstart', handleTouch, { passive: false })
    return () => {
        cancelAnimationFrame(frame)
        window.removeEventListener('resize', resize)
        canvas.removeEventListener('pointerdown', handleDown)
        canvas.removeEventListener('pointermove', handleMove)
        canvas.removeEventListener('pointerup', handleUp)
        canvas.removeEventListener('pointercancel', handleCancel)
        canvas.removeEventListener('touchstart', handleTouch)
    }
  }, [])

  return (
    <>
        <canvas
            ref={canvasRef}
            role='img'
            aria-label='A small basketball game. The 0 of a big 404 is the hoop.'
            className='absolute inset-0 w-full h-full select-none'
        />
        <div className='page-gutter relative mt-3 flex flex-wrap justify-between gap-x-6 gap-y-1 text-sm text-neutral-300 pointer-events-none'>
            <p aria-live='polite'>{message}</p>
            <p className='tabular-nums'>In a row {streak} / Best {best}</p>
        </div>
    </>
  )
}

// Reading or saving can fail when the browser blocks storage. The game works without it.
function readBestStreak() {
    try {
        return Number(localStorage.getItem(BEST_STREAK_KEY)) || 0
    } catch {
        return 0
    }
}

function saveBestStreak(streak: number) {
    try {
        localStorage.setItem(BEST_STREAK_KEY, String(streak))
    } catch {}
}

export default HoopGame
