import { motion } from 'framer-motion'
import { BookOpen } from 'lucide-react'
import { TEMPLATES } from '../lib/chapters'

/** Cards for choosing how to split the year. `onPick(months)`; 12 = one chapter to split yourself. */
export function TemplatePicker({ onPick }: { onPick: (months: number) => void }) {
  const options = [...TEMPLATES, { months: 12, label: 'Custom', detail: 'Start with one chapter and split it your way' }]
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {options.map((t, i) => (
        <motion.button
          key={t.months}
          type="button"
          onClick={() => onPick(t.months)}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 * i }}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.98 }}
          className="rounded-2xl border border-stone-200 bg-white p-5 text-left shadow-sm transition-colors hover:border-accent-300 dark:border-stone-800 dark:bg-stone-900 dark:hover:border-accent-700"
        >
          <div className="mb-3 flex gap-1" aria-hidden>
            {t.months === 12 ? (
              <BookOpen className="size-5 text-accent-600 dark:text-accent-400" />
            ) : (
              Array.from({ length: 12 / t.months }, (_, j) => <span key={j} className="h-2 flex-1 rounded-full bg-accent-200 dark:bg-accent-900" />)
            )}
          </div>
          <p className="font-semibold">{t.label}</p>
          <p className="text-sm text-stone-600 dark:text-stone-400">{t.detail}</p>
        </motion.button>
      ))}
    </div>
  )
}
