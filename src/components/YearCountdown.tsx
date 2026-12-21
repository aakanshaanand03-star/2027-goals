import { motion } from 'framer-motion'
import { CalendarClock, PartyPopper } from 'lucide-react'
import { PLAN_YEAR, yearStatus } from '../lib/year'
import { Card } from './Card'

/** "2027 starts in 11 days" before the year, an animated progress bar during it. */
export function YearCountdown() {
  const status = yearStatus(PLAN_YEAR)

  if (status.kind === 'before') {
    return (
      <Card className="flex items-center gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
          <CalendarClock className="size-6" aria-hidden />
        </span>
        <div>
          <p className="font-semibold">
            {PLAN_YEAR} starts in {status.daysUntilStart} {status.daysUntilStart === 1 ? 'day' : 'days'}
          </p>
          <p className="text-sm text-stone-600 dark:text-stone-400">The perfect time to plan your first chapter.</p>
        </div>
      </Card>
    )
  }

  if (status.kind === 'after') {
    return (
      <Card className="flex items-center gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-accent-50 text-accent-600 dark:bg-accent-950 dark:text-accent-400">
          <PartyPopper className="size-6" aria-hidden />
        </span>
        <p className="font-semibold">{PLAN_YEAR} is complete. What a story you wrote!</p>
      </Card>
    )
  }

  return (
    <Card>
      <div className="flex items-baseline justify-between">
        <p className="font-semibold">
          Day {status.dayOfYear} of {status.totalDays}
        </p>
        <p className="text-sm text-stone-600 dark:text-stone-400">
          You're {status.percent}% through {PLAN_YEAR}
        </p>
      </div>
      <div
        className="mt-3 h-2.5 overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800"
        role="progressbar"
        aria-label={`${PLAN_YEAR} progress`}
        aria-valuenow={status.percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <motion.div
          className="h-full rounded-full bg-accent-500"
          initial={{ width: 0 }}
          animate={{ width: `${status.percent}%` }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        />
      </div>
    </Card>
  )
}
