import { BookOpen } from 'lucide-react'
import { PLAN_YEAR } from '../lib/year'

export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-xl bg-accent-600 text-white shadow-sm shadow-accent-600/30">
        <BookOpen className="size-5" strokeWidth={2.25} aria-hidden />
      </span>
      <span className="text-lg font-semibold tracking-tight">
        {PLAN_YEAR} <span className="text-accent-600 dark:text-accent-400">Chapter</span>
      </span>
    </div>
  )
}
