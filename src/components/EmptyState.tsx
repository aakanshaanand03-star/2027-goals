import { motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

/** Friendly placeholder shown when a section has nothing in it yet. */
export function EmptyState({ icon: Icon, title, children, action }: {
  icon: LucideIcon
  title: string
  children: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-stone-300 px-6 py-14 text-center dark:border-stone-700">
      <motion.span
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.1 }}
        className="mb-4 grid size-14 place-items-center rounded-2xl bg-accent-50 text-accent-600 dark:bg-accent-950 dark:text-accent-400"
      >
        <Icon className="size-7" aria-hidden />
      </motion.span>
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-1 max-w-sm text-sm text-stone-600 dark:text-stone-400">{children}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
