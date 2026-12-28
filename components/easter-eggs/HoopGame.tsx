"use client";

import Link from 'next/link'
import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Tombstone, { wobble } from './Tombstone'

// Lengths marked "em" are relative to the font size of the 404, so the game grows with it
const BALL_RADIUS_EM = 0.115
const MIN_BALL_RADIUS = 16
const RIM = { above: 0.17, radiusX: 0.3, radiusY: 0.07 } // em, "above" is the distance to the middle of the 0
const NET_HEIGHT = 0.36 // em

const GRAVITY = 2600
const MAX_THROW_SPEED = 3200
const FLOOR_BOUNCE = 0.68
const WALL_BOUNCE = 0.7
const RIM_BOUNCE = 0.55
const STONE_BOUNCE = 0.7
// How long the ball hovers while the 0 turns into a hoop
const HOVER_SECONDS = 0.55
const BEST_STREAK_KEY = 'hoop-best-streak'

const YELLOW = '#ffd60a'
const DARK_YELLOW = '#a68b07'
const BLACK = '#0a0a0a'

type Point = { x: number; y: number }
type Score = { points: number; streak: number; best: number }

// Easter egg: looks like a plain 404 page with a basketball lying around. Putting the ball in the 0
// turns the 0 into a hoop and starts the score.
const HoopGame = () => {
  const stageRef = useRef<HTMLDivElement>(null)
  const zeroRef = useRef<HTMLSpanElement>(null)
  const floorRef = useRef<HTMLDivElement>(null)
  const ballRef = useRef<HTMLDivElement>(null)
  const stoneRef = useRef<HTMLButtonElement>(null)
  const spinRef = useRef<SVGSVGElement>(null)
  const shadowRef = useRef<HTMLDivElement>(null)
  const [isHoop, setIsHoop] = useState(false)
  const [score, setScore] = useState<Score>({ points: 0, streak: 0, best: 0 })
  // The points of the last basket. The id makes the "+2" and the swish of the net start again.
  const [basket, setBasket] = useState({ id: 0, points: 0 })

  useEffect(() => {
    const stage = stageRef.current
    const zero = zeroRef.current
    const floor = floorRef.current
    const ballElement = ballRef.current
    const spinElement = spinRef.current
    const stoneElement = stoneRef.current
    const shadow = shadowRef.current
    if (!stage || !zero || !floor || !ballElement || !spinElement || !stoneElement || !shadow) return

    let width = 0
    let height = 0
    let em = 0
    let radius = 0
    let ground = 0 // where the centre of the ball is when it lies on the ground
    let middle: Point = { x: 0, y: 0 } // of the 0
    let rimY = 0
    let stone = { x: 0, top: 0, half: 0 } // the middle, the top and half the width of the tombstone

    let ball: Point = { x: 0, y: 0 }
    let velocity: Point = { x: 0, y: 0 }
    let angle = 0
    let hoop = false
    let grip: Point | null = null // from the pointer to the centre of the ball, while dragging
    let trail: (Point & { time: number })[] = []
    let hover = 0 // seconds left
    let isInNet = false
    let shot: { points: number } | null = null // a throw that hasn't scored or landed yet
    let total: Score = { points: 0, streak: 0, best: readBestStreak() }
    let frame = 0
    let lastTime = 0

    const isMiddleOfZero = (point: Point, size: number) =>
        Math.abs(point.x - middle.x) < em * 0.17 * size && Math.abs(point.y - middle.y) < em * 0.24 * size

    const isOverRim = (inside = 0.24) => Math.abs(ball.x - middle.x) < em * inside

    const render = () => {
        ballElement.style.transform = `translate(${ball.x - radius}px, ${ball.y - radius}px)`
        spinElement.style.transform = `rotate(${angle}rad)`
        // Behind the front of the hoop while falling into it, otherwise in front of everything
        const isGoingIn = hoop && !grip && isOverRim() && ball.y < rimY + em * NET_HEIGHT + radius &&
            (isInNet || (velocity.y >= 0 && ball.y <= rimY))
        ballElement.style.zIndex = isGoingIn ? '20' : '40'
        const lift = Math.min(Math.max(ground - ball.y, 0) / height, 1)
        shadow.style.transform = `translate(${ball.x - radius}px, ${ground + radius * 0.82}px) scale(${1 - lift * 0.5})`
        shadow.style.opacity = String(0.7 * (1 - lift))
    }

    const updateScore = (next: Score) => {
        total = next
        setScore(next)
    }

    const addBasket = () => {
        const points = shot?.points ?? 1
        const streak = total.streak + 1
        const best = Math.max(total.best, streak)
        if (best > total.best) saveBestStreak(best)
        updateScore({ points: total.points + points, streak, best })
        setBasket(({ id }) => ({ id: id + 1, points }))
        shot = null
        isInNet = true
        // The net catches some of the speed
        velocity = { x: velocity.x * 0.15, y: Math.min(velocity.y, 700) }
    }

    const turnIntoHoop = () => {
        hoop = true
        hover = HOVER_SECONDS
        shot = { points: 1 }
        velocity = { x: 0, y: 0 }
        setIsHoop(true)
    }

    // Bounces the falling ball off the left and right end of the rim
    const bounceOffRim = () => {
        for (const side of [-1, 1]) {
            const dx = ball.x - (middle.x + side * em * RIM.radiusX)
            const dy = ball.y - rimY
            const distance = Math.hypot(dx, dy) || 1
            const overlap = radius - distance
            const normal = { x: dx / distance, y: dy / distance }
            const speed = velocity.x * normal.x + velocity.y * normal.y
            if (overlap <= 0 || speed >= 0) continue
            ball = { x: ball.x + normal.x * overlap, y: ball.y + normal.y * overlap }
            velocity = {
                x: velocity.x - (1 + RIM_BOUNCE) * speed * normal.x,
                y: velocity.y - (1 + RIM_BOUNCE) * speed * normal.y,
            }
        }
    }

    // Pushes the ball out of the tombstone, which has straight sides and a round top.
    // Returns the direction of the push, or nothing when they don't touch.
    const pushOffStone = (): Point | undefined => {
        const dx = ball.x - stone.x
        // The ball doesn't fit between the wall and the stone, so there it stays on top and rolls back out
        if (dx < 0 && stone.x - stone.half < radius * 2) {
            if (ball.y + radius <= stone.top) return
            ball = { x: ball.x, y: stone.top - radius }
            return { x: 0, y: -1 }
        }
        const roundY = stone.top + stone.half
        if (ball.y < roundY) {
            const dy = ball.y - roundY
            const distance = Math.hypot(dx, dy)
            const reach = stone.half + radius
            if (distance >= reach) return
            const normal = distance ? { x: dx / distance, y: dy / distance } : { x: 0, y: -1 }
            ball = { x: stone.x + normal.x * reach, y: roundY + normal.y * reach }
            return normal
        }
        if (Math.abs(dx) >= stone.half + radius) return
        const side = dx < 0 ? -1 : 1
        ball = { x: stone.x + side * (stone.half + radius), y: ball.y }
        return { x: side, y: 0 }
    }

    const bounceOffStone = () => {
        const normal = pushOffStone()
        if (!normal) return
        const speed = velocity.x * normal.x + velocity.y * normal.y
        if (speed >= 0) return
        const back = Math.abs(velocity.x) * STONE_BOUNCE
        const isSideHit = Math.abs(normal.x) > 0.4 && velocity.x * normal.x < 0
        velocity = {
            x: velocity.x - (1 + STONE_BOUNCE) * speed * normal.x,
            y: velocity.y - (1 + STONE_BOUNCE) * speed * normal.y,
        }
        // The stone is much lower than the ball, which would hop over it instead of bouncing back
        if (isSideHit) velocity.x = Math.sign(normal.x) * Math.max(back, velocity.x * normal.x)
        // Keeps the ball from balancing on the top
        if (Math.abs(normal.x) < 0.1 && Math.abs(velocity.x) < 60) velocity.x = normal.x < 0 ? -60 : 60
        if (speed < -120) wobble(stoneElement)
    }

    const move = (seconds: number) => {
        const before = ball
        velocity.y += GRAVITY * seconds
        ball = { x: ball.x + velocity.x * seconds, y: ball.y + velocity.y * seconds }
        angle += (velocity.x * seconds) / radius

        if (!hoop && shot && isMiddleOfZero(ball, 0.7)) return turnIntoHoop()
        if (hoop && velocity.y > 0) {
            if (before.y <= rimY && ball.y > rimY && isOverRim()) addBasket()
            else if (!isInNet) bounceOffRim()
        }
        if (isInNet && ball.y > rimY + em * NET_HEIGHT + radius) isInNet = false
        bounceOffStone()

        if (ball.x < radius || ball.x > width - radius) {
            ball.x = Math.min(Math.max(ball.x, radius), width - radius)
            velocity.x *= -WALL_BOUNCE
        }
        if (ball.y >= ground) {
            ball.y = ground
            velocity.y = velocity.y > 140 ? -velocity.y * FLOOR_BOUNCE : 0
            velocity.x *= velocity.y ? 0.92 : Math.exp(-1.6 * seconds)
            if (shot && hoop) updateScore({ ...total, streak: 0 })
            shot = null
        }
    }

    const step = (time: number) => {
        // Long pauses, such as a hidden tab, count as one short frame
        const seconds = Math.min((time - lastTime) / 1000, 1 / 30)
        lastTime = time
        frame = 0
        if (grip) return

        if (hover > 0) {
            hover -= seconds
            const pull = 1 - Math.exp(-9 * seconds)
            ball = {
                x: ball.x + (middle.x - ball.x) * pull,
                y: ball.y + (rimY - em * 0.24 - ball.y) * pull,
            }
        } else {
            // Small steps, so that a fast ball can't jump through the rim
            for (let i = 0; i < 4 && hover <= 0; i++) move(seconds / 4)
        }
        render()
        const isResting = hover <= 0 && ball.y >= ground && velocity.y === 0 && Math.abs(velocity.x) < 6
        if (!isResting) frame = requestAnimationFrame(step)
    }

    const animate = () => {
        if (frame) return
        lastTime = performance.now()
        frame = requestAnimationFrame(step)
    }

    const pointOf = (event: PointerEvent): Point => {
        const box = stage.getBoundingClientRect()
        return { x: event.clientX - box.left, y: event.clientY - box.top }
    }

    const handleDown = (event: PointerEvent) => {
        if (hover > 0 || grip) return
        event.preventDefault()
        ballElement.setPointerCapture(event.pointerId)
        const point = pointOf(event)
        grip = { x: ball.x - point.x, y: ball.y - point.y }
        trail = [{ ...ball, time: performance.now() }]
        velocity = { x: 0, y: 0 }
        isInNet = false
        shot = null
        ballElement.style.cursor = 'grabbing'
        render()
    }

    const handleMove = (event: PointerEvent) => {
        if (!grip) return
        const point = pointOf(event)
        const x = Math.min(Math.max(point.x + grip.x, radius), width - radius)
        const y = Math.min(Math.max(point.y + grip.y, radius), ground)
        angle += (x - ball.x) / radius / 3
        ball = { x, y }
        pushOffStone()
        const now = performance.now()
        trail = [...trail.filter(({ time }) => now - time < 90), { ...ball, time: now }]
        render()
    }

    const handleUp = () => {
        if (!grip) return
        grip = null
        ballElement.style.cursor = ''

        // The speed of the last moment before letting go. Holding still first means just dropping the ball.
        const now = performance.now()
        const recent = trail.filter(({ time }) => now - time < 90)
        if (recent.length > 1) {
            const seconds = Math.max(now - recent[0].time, 16) / 1000
            const throwX = (ball.x - recent[0].x) / seconds
            const throwY = (ball.y - recent[0].y) / seconds
            const limit = Math.min(1, MAX_THROW_SPEED / (Math.hypot(throwX, throwY) || 1))
            velocity = { x: throwX * limit, y: throwY * limit }
        }

        const isThrow = ground - ball.y > radius * 2 || velocity.y < -300
        if (isThrow) shot = { points: pointsFrom(ball) }

        if (!hoop && isMiddleOfZero(ball, 1)) {
            turnIntoHoop()
        } else if (hoop && isOverRim() && ball.y > rimY && ball.y < rimY + em * NET_HEIGHT * 0.6) {
            // Put straight into the hoop by hand
            addBasket()
        }
        animate()
    }

    // Like on a real court, shots from further away are worth more
    const pointsFrom = (from: Point) => {
        const distance = Math.hypot(from.x - middle.x, from.y - rimY) / Math.hypot(width, height)
        return distance < 0.17 ? 1 : distance < 0.34 ? 2 : 3
    }

    const resize = () => {
        const isFirst = width === 0
        const stageBox = stage.getBoundingClientRect()
        const zeroBox = zero.getBoundingClientRect()
        const floorBox = floor.getBoundingClientRect()
        const place = isFirst ? 0 : ball.x / width
        width = stageBox.width
        height = stageBox.height
        em = parseFloat(getComputedStyle(zero).fontSize)
        radius = Math.max(em * BALL_RADIUS_EM, MIN_BALL_RADIUS)
        ground = floorBox.top - stageBox.top + floorBox.height * 0.4 - radius
        middle = {
            x: zeroBox.left - stageBox.left + zeroBox.width / 2,
            y: zeroBox.top - stageBox.top + zeroBox.height / 2,
        }
        rimY = middle.y - em * RIM.above
        // Measured on the parent, because the stone itself wobbles
        const stoneBox = stoneElement.parentElement!.getBoundingClientRect()
        stone = {
            x: stoneBox.left - stageBox.left + stoneBox.width / 2,
            top: stoneBox.top - stageBox.top,
            half: stoneBox.width / 2,
        }

        for (const element of [ballElement, shadow]) element.style.width = `${radius * 2}px`
        ballElement.style.height = `${radius * 2}px`
        shadow.style.height = `${radius * 0.36}px`
        ball = { x: isFirst ? width - Math.max(24, width * 0.07) - radius : place * width, y: ground }
        ball.x = Math.min(Math.max(ball.x, radius), width - radius)
        pushOffStone()
        velocity = { x: 0, y: 0 }
        grip = null
        hover = 0
        isInNet = false
        shot = null
        ballElement.style.visibility = shadow.style.visibility = 'visible'
        render()
    }

    setScore(total)
    resize()
    window.addEventListener('resize', resize)
    ballElement.addEventListener('pointerdown', handleDown)
    ballElement.addEventListener('pointermove', handleMove)
    ballElement.addEventListener('pointerup', handleUp)
    ballElement.addEventListener('pointercancel', handleUp)
    return () => {
        cancelAnimationFrame(frame)
        window.removeEventListener('resize', resize)
        ballElement.removeEventListener('pointerdown', handleDown)
        ballElement.removeEventListener('pointermove', handleMove)
        ballElement.removeEventListener('pointerup', handleUp)
        ballElement.removeEventListener('pointercancel', handleUp)
    }
  }, [])

  return (
    <div ref={stageRef} className='relative w-full h-[100svh] min-h-[340px] overflow-hidden flex flex-col bg-black text-white'>
        <div aria-live='polite' className='absolute inset-x-0 top-0 pt-5 sm:pt-8 px-6 pointer-events-none'>
            {isHoop && (
                <motion.dl
                    initial={{ opacity: 0, y: -16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 }}
                    // On a phone held sideways there is only room at the left
                    className='flex justify-center gap-8 sm:gap-12 text-center [@media(max-height:500px)]:flex-col [@media(max-height:500px)]:items-start [@media(max-height:500px)]:gap-3 [@media(max-height:500px)]:text-left'
                >
                    {[['Score', score.points], ['In a row', score.streak], ['Best run', score.best]].map(([label, value]) => (
                        <div key={label} className='flex flex-col-reverse'>
                            <dt className='text-xs sm:text-sm text-neutral-300'>{label}</dt>
                            <dd className='text-2xl sm:text-4xl font-bold tabular-nums'>{value}</dd>
                        </div>
                    ))}
                </motion.dl>
            )}
        </div>

        <main className='flex-1 flex flex-col items-center justify-center pt-10'>
            <h1 aria-label='404' className='text-[min(34vw,42svh)] leading-[0.8] font-extrabold whitespace-nowrap select-none'>
                4
                <span ref={zeroRef} className='relative inline-block'>
                    <motion.span
                        className='inline-block'
                        initial={false}
                        animate={isHoop ? { scaleY: 0.2, y: '-21%', opacity: 0 } : { scaleY: 1, y: 0, opacity: 1 }}
                        transition={{ duration: 0.3, ease: 'easeIn', opacity: { delay: 0.18, duration: 0.12 } }}
                    >
                        0
                    </motion.span>
                    {isHoop && <HoopHalf part='back' swishes={basket.id} />}
                    {isHoop && <HoopHalf part='front' swishes={basket.id} />}
                    <AnimatePresence>
                        {basket.id > 0 && (
                            <motion.span
                                key={basket.id}
                                initial={{ opacity: 1, y: 0 }}
                                animate={{ opacity: 0, y: '-60%' }}
                                transition={{ duration: 1.1, ease: 'easeOut' }}
                                className='absolute z-30 inset-x-0 -top-[0.3em] text-center text-brand text-[0.28em] leading-none pointer-events-none'
                            >
                                +{basket.points}
                            </motion.span>
                        )}
                    </AnimatePresence>
                </span>
                4
            </h1>
            <p className='mt-6 sm:mt-8 font-bold text-2xl sm:text-3xl'>Page Not Found!</p>
            <Link href='/' className='mt-4 text-xs tracking-wider uppercase px-4 py-2 rounded border hover:bg-brand hover:text-ink transition-colors duration-200'>Back to Home</Link>
        </main>

        <div ref={floorRef} className='relative flex-none h-[max(48px,9svh)] bg-neutral-900 border-t border-neutral-700'>
            <Tombstone ref={stoneRef} className='absolute left-[max(24px,5vw)] bottom-[80%]' />
        </div>
        <div ref={shadowRef} aria-hidden className='invisible absolute left-0 top-0 rounded-[50%] bg-black pointer-events-none' />
        {/* before: makes the ball easier to grab on small screens */}
        <div
            ref={ballRef}
            aria-hidden
            className="invisible absolute left-0 top-0 rounded-full cursor-grab touch-none select-none before:content-[''] before:absolute before:-inset-2 before:rounded-full"
        >
            <svg ref={spinRef} viewBox='-50 -50 100 100' className='relative block w-full h-full pointer-events-none'>
                <circle r='49' fill={YELLOW} />
                <g fill='none' stroke={BLACK} strokeWidth='3.5'>
                    <circle r='48' />
                    <path d='M-49 0H49M0-49V49M-33-36Q-8 0-33 36M33-36Q8 0 33 36' />
                </g>
            </svg>
        </div>
    </div>
  )
}

// The hoop is drawn around the middle of its rim, with 100 units to the em. The back half is behind the ball
// and the front half before it, so the ball drops in between.
const RIM_X = RIM.radiusX * 100
const RIM_Y = RIM.radiusY * 100
const NET_ROWS = 4
const NET_STRINGS = 6

// Criss-cross strings that get closer together towards the bottom. The top always stays on the rim:
// length and width only change the net below it.
function netPath(side: 1 | -1, length = 1, width = 1) {
    const point = (string: number, row: number) => {
        const depth = row / NET_ROWS
        const radius = (1 - 0.42 * depth ** 0.7) * (1 + (width - 1) * depth)
        const turn = Math.PI * (string / NET_STRINGS)
        const x = -Math.cos(turn) * RIM_X * radius
        const y = side * Math.sin(turn) * RIM_Y * radius + depth * NET_HEIGHT * 100 * length
        return `${x.toFixed(1)} ${y.toFixed(1)}`
    }
    const strings: string[] = []
    for (let start = 0; start <= NET_STRINGS; start++) {
        for (const direction of [1, -1]) {
            let path = `M${point(start, 0)}`
            for (let row = 1; row <= NET_ROWS; row++) {
                // Strings that reach the side of the net turn around
                const string = start + direction * row
                const folded = string < 0 ? -string : string > NET_STRINGS ? 2 * NET_STRINGS - string : string
                path += `L${point(folded, row)}`
            }
            strings.push(path)
        }
    }
    return strings.join('')
}

const netShapes = (side: 1 | -1) => ({
    folded: netPath(side, 0),
    rest: netPath(side),
    // Stretches as the ball goes through, then springs back
    swish: [[1, 1], [1.25, 0.8], [0.88, 1.12], [1.06, 0.95], [1, 1]].map(([length, width]) => netPath(side, length, width)),
})

const NET = { front: netShapes(1), back: netShapes(-1) }

const HoopHalf = ({ part, swishes }: { part: 'front' | 'back'; swishes: number }) => (
    <motion.svg
        viewBox='-50 -20 100 70'
        aria-hidden
        initial={{ opacity: 0, scaleY: 2.2 }}
        animate={{ opacity: 1, scaleY: 1 }}
        transition={{ delay: 0.16, type: 'spring', stiffness: 260, damping: 16, opacity: { delay: 0.16, duration: 0.1 } }}
        // The middle of the rim is 20 units below the top of the picture
        style={{ top: `calc(50% - ${RIM.above + 0.2}em)`, transformOrigin: '50% 28.6%', zIndex: part === 'front' ? 30 : 10 }}
        className='absolute left-1/2 -ml-[0.5em] w-[1em] h-[0.7em] overflow-visible pointer-events-none'
    >
        {/* The key makes the swish start again with every basket */}
        <motion.path
            key={swishes}
            fill='none'
            stroke='white'
            strokeWidth='1.1'
            strokeLinejoin='round'
            opacity={part === 'front' ? 0.95 : 0.4}
            initial={{ d: swishes ? NET[part].rest : NET[part].folded }}
            animate={{ d: swishes ? NET[part].swish : NET[part].rest }}
            transition={swishes ? { duration: 0.6 } : { delay: 0.3, duration: 0.3, ease: 'easeOut' }}
        />
        <path
            d={`M${-RIM_X} 0A${RIM_X} ${RIM_Y} 0 0 ${part === 'front' ? 0 : 1} ${RIM_X} 0`}
            fill='none'
            stroke={part === 'front' ? YELLOW : DARK_YELLOW}
            strokeWidth='4'
            // Only the back half gets round ends, which close the joint from behind
            strokeLinecap={part === 'front' ? 'butt' : 'round'}
        />
    </motion.svg>
)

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
