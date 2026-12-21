import { motion } from 'framer-motion'
import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme, type Theme } from '../hooks/useTheme'

const OPTIONS: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'system', label: 'System', icon: Monitor },
  { value: 'dark', label: 'Dark', icon: Moon },
]

/** Light / System / Dark segmented control. `compact` hides the text labels. */
export function ThemeSwitcher({ compact = false, id }: { compact?: boolean; id: string }) {
  const { theme, setTheme } = useTheme()

  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      className="inline-flex rounded-xl bg-stone-100 p-1 dark:bg-stone-800/70"
    >
      {OPTIONS.map(({ value, label, icon: Icon }) => {
        const active = theme === value
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={label}
            title={label}
            onClick={() => setTheme(value)}
            className={`relative flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors ${
              active ? 'text-stone-900 dark:text-white' : 'text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200'
            }`}
          >
            {active && (
              <motion.span
                layoutId={`theme-pill-${id}`}
                className="absolute inset-0 rounded-lg bg-white shadow-sm dark:bg-stone-700"
                transition={{ type: 'spring', stiffness: 500, damping: 35 }}
              />
            )}
            <Icon className="relative size-4" aria-hidden />
            {!compact && <span className="relative">{label}</span>}
          </button>
        )
      })}
    </div>
  )
}
