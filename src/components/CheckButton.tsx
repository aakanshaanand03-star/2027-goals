import { motion } from 'framer-motion'
import { Check } from 'lucide-react'

/** Round tick button with a springy check mark. */
export function CheckButton({ checked, onToggle, label, size = 'md' }: {
  checked: boolean
  onToggle: () => void
  label: string
  size?: 'sm' | 'md'
}) {
  const box = size === 'sm' ? 'size-5' : 'size-7'
  const icon = size === 'sm' ? 'size-3' : 'size-4'
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={checked}
      aria-label={label}
      className={`grid ${box} shrink-0 place-items-center rounded-full border-2 transition ${
        checked ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-stone-300 text-transparent hover:border-emerald-400 dark:border-stone-600'
      }`}
    >
      <motion.span initial={false} animate={{ scale: checked ? 1 : 0.4, opacity: checked ? 1 : 0 }} transition={{ type: 'spring', stiffness: 600, damping: 20 }}>
        <Check className={icon} strokeWidth={3} aria-hidden />
      </motion.span>
    </button>
  )
}
