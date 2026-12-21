import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, ShieldCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { NAME_MAX } from '../lib/planData'
import { ui } from '../lib/ui'
import { PLAN_YEAR } from '../lib/year'
import { usePlanStore } from '../store/usePlanStore'

/** First screen a new user sees: asks for their name so the app can greet them. */
export function WelcomeScreen() {
  const setName = usePlanStore((s) => s.setName)
  const [name, setNameInput] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (name.trim()) setName(name)
  }

  return (
    <main className="grid min-h-dvh place-items-center px-6 py-12">
      <motion.div
        className="w-full max-w-md text-center"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        <motion.span
          className="mx-auto mb-6 grid size-16 place-items-center rounded-2xl bg-accent-600 text-white shadow-lg shadow-accent-600/30"
          initial={{ scale: 0.5, rotate: -12 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.1 }}
        >
          <BookOpen className="size-8" aria-hidden />
        </motion.span>
        <h1 className="text-3xl font-semibold tracking-tight">Welcome to {PLAN_YEAR} Chapter</h1>
        <p className="mt-2 text-stone-600 dark:text-stone-400">Write your year, one chapter at a time.</p>

        <form onSubmit={submit} className="mt-10 text-left">
          <label htmlFor="welcome-name" className={ui.label}>
            What should we call you?
          </label>
          <input
            id="welcome-name"
            className={ui.input}
            value={name}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Your first name"
            maxLength={NAME_MAX}
            autoComplete="given-name"
            autoFocus
          />
          <button type="submit" className={`${ui.button} ${ui.primary} mt-4 w-full py-3`} disabled={!name.trim()}>
            Let’s begin
            <ArrowRight className="size-4" aria-hidden />
          </button>
        </form>

        <p className="mt-8 flex items-start justify-center gap-2 text-left text-xs text-stone-500">
          <ShieldCheck className="size-4 shrink-0 text-emerald-600" aria-hidden />
          Your name and plans are saved only on this device. Nobody else can see or change them.
        </p>
      </motion.div>
    </main>
  )
}
