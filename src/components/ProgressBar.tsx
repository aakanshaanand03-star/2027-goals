import { motion } from 'framer-motion'

/** Animated progress bar; the fill grows smoothly when the value changes. */
export function ProgressBar({ value, label, size = 'sm', color = 'bg-accent-500', className = '' }: {
  value: number
  label?: string
  size?: 'xs' | 'sm' | 'md'
  color?: string
  className?: string
}) {
  const height = size === 'xs' ? 'h-1' : size === 'sm' ? 'h-1.5' : 'h-2.5'
  const fill = value >= 100 ? 'bg-emerald-500' : color
  return (
    <div
      className={`${height} overflow-hidden rounded-full bg-stone-200/70 dark:bg-stone-800 ${className}`}
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <motion.div
        className={`h-full rounded-full ${fill}`}
        initial={false}
        animate={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        transition={{ type: 'spring', stiffness: 120, damping: 20 }}
      />
    </div>
  )
}
