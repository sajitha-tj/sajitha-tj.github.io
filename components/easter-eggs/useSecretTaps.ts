import { useRef } from 'react'

const TAPS_NEEDED = 5
const MAX_PAUSE_MS = 600

// Returns a click handler that calls onUnlock after five quick clicks or taps
export function useSecretTaps(onUnlock: () => void) {
    const taps = useRef({ count: 0, last: 0 })

    return () => {
        const now = Date.now()
        const { count, last } = taps.current
        const newCount = now - last < MAX_PAUSE_MS ? count + 1 : 1
        const unlocked = newCount === TAPS_NEEDED
        taps.current = { count: unlocked ? 0 : newCount, last: now }
        if (unlocked) onUnlock()
    }
}
