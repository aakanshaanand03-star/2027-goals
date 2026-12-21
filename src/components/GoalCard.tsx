import { motion } from 'framer-motion'
import { Check, Crosshair, Pencil, Sparkles, Trash2 } from 'lucide-react'
import { COLORS } from '../lib/colors'
import type { Category, YearlyGoal } from '../lib/types'
import { ui } from '../lib/ui'
import { CategoryBadge } from './CategoryBadge'
import { ProgressBar } from './ProgressBar'

export function GoalCard({ goal, category, progress, chapterGoalCount, onToggle, onEdit, onDelete, onPlanWithAi }: {
  goal: YearlyGoal
  progress: number
  chapterGoalCount: number
  category: Category | undefined
  onToggle: () => void
  onEdit: () => void
  onDelete: () => void
  onPlanWithAi: () => void
}) {
  const done = goal.status === 'done'
  const stripe = category ? COLORS[category.color].bar : COLORS.stone.bar

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
      className={`group relative overflow-hidden rounded-2xl border border-stone-200/80 bg-white p-5 pl-6 shadow-sm transition-shadow hover:shadow-md dark:border-stone-800 dark:bg-stone-900 ${done ? 'opacity-75' : ''}`}
    >
      <span className={`absolute inset-y-0 left-0 w-1.5 ${stripe}`} aria-hidden />

      <div className="flex items-start gap-4">
        <button
          type="button"
          onClick={onToggle}
          aria-pressed={done}
          aria-label={done ? `Mark "${goal.title}" as not done` : `Mark "${goal.title}" as done`}
          className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border-2 transition ${
            done ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-stone-300 text-transparent hover:border-emerald-400 dark:border-stone-600'
          }`}
        >
          <motion.span initial={false} animate={{ scale: done ? 1 : 0.4, opacity: done ? 1 : 0 }} transition={{ type: 'spring', stiffness: 600, damping: 20 }}>
            <Check className="size-4" strokeWidth={3} aria-hidden />
          </motion.span>
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <CategoryBadge category={category} />
            {done && <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">Achieved 🎉</span>}
          </div>
          <h3 className={`mt-2 text-lg font-semibold leading-snug break-words ${done ? 'text-stone-500 line-through decoration-2' : ''}`}>
            {goal.title}
          </h3>
          {goal.target && (
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-stone-600 dark:text-stone-400">
              <Crosshair className="size-3.5" aria-hidden /> Target: {goal.target}
            </p>
          )}
          <div className="mt-3 flex items-center gap-3">
            <ProgressBar value={progress} label={`${goal.title} progress`} className="flex-1" color={category ? COLORS[category.color].bar : COLORS.stone.bar} />
            <span className="w-10 text-right text-xs font-medium text-stone-500 tabular-nums">{progress}%</span>
          </div>
          {chapterGoalCount === 0 && !done && (
            <p className="mt-1 text-xs text-stone-500">
              Add chapter goals that support this to track progress, or{' '}
              <button type="button" onClick={onPlanWithAi} className="font-medium text-accent-600 underline-offset-2 hover:underline dark:text-accent-400">
                plan it with AI
              </button>
              .
            </p>
          )}
          {goal.why && (
            <p className="mt-3 border-l-2 border-stone-200 pl-3 text-sm whitespace-pre-line text-stone-600 italic dark:border-stone-700 dark:text-stone-400">
              {goal.why}
            </p>
          )}
        </div>

        <div className="-mt-1 -mr-2 flex shrink-0 gap-0.5 sm:opacity-0 sm:transition sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
          {!done && (
            <button type="button" className={`${ui.ghostIcon} hover:!text-accent-600`} onClick={onPlanWithAi} aria-label={`Plan "${goal.title}" with AI`} title="Plan with AI">
              <Sparkles className="size-4" aria-hidden />
            </button>
          )}
          <button type="button" className={ui.ghostIcon} onClick={onEdit} aria-label={`Edit "${goal.title}"`}>
            <Pencil className="size-4" aria-hidden />
          </button>
          <button type="button" className={`${ui.ghostIcon} hover:!text-rose-600`} onClick={onDelete} aria-label={`Delete "${goal.title}"`}>
            <Trash2 className="size-4" aria-hidden />
          </button>
        </div>
      </div>
    </motion.article>
  )
}
