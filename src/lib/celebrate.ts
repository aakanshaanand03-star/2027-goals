import confetti from 'canvas-confetti'

/**
 * Confetti bursts. `disableForReducedMotion` skips them for people who turned on
 * "reduce motion" on their device.
 */
export function celebrate(size: 'small' | 'big' = 'small') {
  const base = { disableForReducedMotion: true, zIndex: 70, colors: ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b', '#f43f5e', '#0ea5e9'] }
  if (size === 'small') {
    confetti({ ...base, particleCount: 60, spread: 60, startVelocity: 35, origin: { y: 0.75 } })
    return
  }
  confetti({ ...base, particleCount: 90, angle: 60, spread: 70, origin: { x: 0, y: 0.8 } })
  confetti({ ...base, particleCount: 90, angle: 120, spread: 70, origin: { x: 1, y: 0.8 } })
  setTimeout(() => confetti({ ...base, particleCount: 120, spread: 100, startVelocity: 45, origin: { y: 0.6 } }), 250)
}
