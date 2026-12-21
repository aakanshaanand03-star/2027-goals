import { AnimatePresence, motion } from 'framer-motion'
import { Quote } from 'lucide-react'
import { useEffect, useState } from 'react'
import { quoteOfTheDay } from '../lib/quotes'
import { dayMessage } from '../lib/year'

const SHOWN_KEY = 'chapter.greeted'
const AUTO_CLOSE_MS = 4500

/**
 * Full-screen "Hello, <name>" greeting with the quote of the day, shown once each
 * time the app is opened. Closes by itself, or on any tap / key press.
 */
export function GreetingSplash({ name }: { name: string }) {
  const [open, setOpen] = useState(() => sessionStorage.getItem(SHOWN_KEY) !== '1')
  const [now] = useState(() => new Date())

  useEffect(() => {
    if (!open) return
    sessionStorage.setItem(SHOWN_KEY, '1')
    const close = () => setOpen(false)
    const timer = setTimeout(close, AUTO_CLOSE_MS)
    window.addEventListener('keydown', close)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', close)
    }
  }, [open])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Hello, ${name}`}
          className="fixed inset-0 z-[60] grid cursor-pointer place-items-center bg-gradient-to-br from-accent-600 via-accent-700 to-violet-800 px-8 text-white"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.4 } }}
          onClick={() => setOpen(false)}
        >
          <div className="max-w-xl text-center">
            <motion.p
              className="text-4xl font-semibold tracking-tight sm:text-6xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.5, ease: 'easeOut' }}
            >
              Hello, {name}{' '}
              <motion.span
                className="inline-block origin-[70%_70%]"
                animate={{ rotate: [0, 18, -8, 18, 0] }}
                transition={{ delay: 0.7, duration: 1.1 }}
                aria-hidden
              >
                👋
              </motion.span>
            </motion.p>
            <motion.p
              className="mt-4 text-lg text-white/85 sm:text-xl"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
            >
              {dayMessage(now)}
            </motion.p>
            <motion.figure
              className="mx-auto mt-10 max-w-md rounded-2xl bg-white/10 px-6 py-5 backdrop-blur"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.9, duration: 0.5 }}
            >
              <Quote className="mx-auto mb-2 size-5 text-white/60" aria-hidden />
              <blockquote className="text-base italic">{quoteOfTheDay(now)}</blockquote>
            </motion.figure>
            <motion.p
              className="mt-10 text-sm text-white/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.6 }}
            >
              Tap anywhere to continue
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
