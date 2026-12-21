import { AnimatePresence, motion } from 'framer-motion'
import { useToasts } from '../store/useToasts'

export function Toaster() {
  const toasts = useToasts((s) => s.toasts)
  const dismiss = useToasts((s) => s.dismiss)
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[65] flex flex-col items-center gap-2 px-4 md:bottom-8">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.button
            key={t.id}
            type="button"
            layout
            onClick={() => dismiss(t.id)}
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            className="pointer-events-auto flex max-w-md items-center gap-2.5 rounded-2xl bg-stone-900 px-4 py-3 text-left text-sm font-medium text-white shadow-xl dark:bg-white dark:text-stone-900"
          >
            <span className="text-lg" aria-hidden>{t.emoji}</span>
            {t.message}
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  )
}
