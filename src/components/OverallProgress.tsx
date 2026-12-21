import { useProgress } from '../hooks/useProgress'
import { PLAN_YEAR, yearStatus } from '../lib/year'
import { Card } from './Card'
import { ProgressBar } from './ProgressBar'

/** "You're 12% through 2027 — and 18% through your goals." */
export function OverallProgress() {
  const progress = useProgress()
  const goalsPercent = progress.overall()
  const status = yearStatus(PLAN_YEAR)
  const yearPercent = status.kind === 'during' ? status.percent : status.kind === 'after' ? 100 : 0

  let message: string
  if (status.kind === 'before') message = goalsPercent > 0 ? `A head start: ${goalsPercent}% done before ${PLAN_YEAR} even begins!` : 'Your progress will show here as you finish chapter goals.'
  else if (goalsPercent >= yearPercent) message = `You're ${yearPercent}% through ${PLAN_YEAR} and ${goalsPercent}% through your goals — ahead of schedule!`
  else if (yearPercent - goalsPercent <= 10) message = `You're ${yearPercent}% through ${PLAN_YEAR} and ${goalsPercent}% through your goals — right on track.`
  else message = `You're ${yearPercent}% through ${PLAN_YEAR} and ${goalsPercent}% through your goals. A focused week can close the gap.`

  return (
    <Card className="!p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-semibold">Overall progress</h2>
        <span className="text-2xl font-semibold tabular-nums">{goalsPercent}%</span>
      </div>
      <ProgressBar value={goalsPercent} label="Overall goal progress" size="md" className="mt-3" />
      {status.kind !== 'before' && (
        <div className="relative mt-1 h-3" aria-hidden>
          <span className="absolute top-0 h-3 w-0.5 bg-stone-400" style={{ left: `${yearPercent}%` }} title="How much of the year has passed" />
        </div>
      )}
      <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">{message}</p>
    </Card>
  )
}
