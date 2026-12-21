import confetti from 'canvas-confetti'

/**
 * Confetti bursts. `disableForReducedMotion` skips them for people who turned on
 * "reduce motion" on their device.
 *
 * We make our own confetti "cannon" with `useWorker: false`: the default one draws in a
 * background worker loaded from a blob: URL, which our strict security policy (CSP) blocks.
 */
let fire: confetti.CreateTypes | null = null
function cannon(): confetti.CreateTypes {
  fire ??= confetti.create(undefined, { resize: true, useWorker: false, disableForReducedMotion: true })
  return fire
}

export function celebrate(size: 'small' | 'big' = 'small') {
  const shoot = cannon()
  const base = { zIndex: 70, colors: ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b', '#f43f5e', '#0ea5e9'] }
  if (size === 'small') {
    void shoot({ ...base, particleCount: 60, spread: 60, startVelocity: 35, origin: { y: 0.75 } })
    return
  }
  void shoot({ ...base, particleCount: 90, angle: 60, spread: 70, origin: { x: 0, y: 0.8 } })
  void shoot({ ...base, particleCount: 90, angle: 120, spread: 70, origin: { x: 1, y: 0.8 } })
  setTimeout(() => void shoot({ ...base, particleCount: 120, spread: 100, startVelocity: 45, origin: { y: 0.6 } }), 250)
}
