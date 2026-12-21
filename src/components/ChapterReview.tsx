import { ArrowRight, Check, NotebookPen } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { goalsOfChapter } from '../lib/chapterGoals'
import { chapterLabel, type ChapterTiming } from '../lib/chapters'
import { REVIEW_TEXT_MAX } from '../lib/planData'
import { carryForwardGoals, nextChapter, reviewOf, saveReview, type ReviewInput } from '../lib/reviews'
import type { Chapter } from '../lib/types'
import { ui } from '../lib/ui'
import { usePlanStore } from '../store/usePlanStore'
import { toast } from '../store/useToasts'
import { Card } from './Card'
import { ConfirmDialog } from './ConfirmDialog'

const QUESTIONS: { key: keyof ReviewInput; label: string; placeholder: string }[] = [
  { key: 'wentWell', label: 'What went well?', placeholder: 'Wins, habits that stuck, things you’re proud of…' },
  { key: 'didntWork', label: 'What didn’t work?', placeholder: 'What got in the way? Be kind to yourself.' },
  { key: 'carryForward', label: 'What will you carry into the next chapter?', placeholder: 'One or two lessons or changes for next time…' },
]

/** End-of-chapter reflection, plus moving unfinished goals to the next chapter. */
export function ChapterReview({ chapter, timing }: { chapter: Chapter; timing: ChapterTiming }) {
  const plan = usePlanStore()
  const { update, chapters } = plan
  const saved = reviewOf(plan, chapter.id)
  const next = nextChapter(chapters, chapter.id)
  const unfinished = goalsOfChapter(plan, chapter.id).filter((g) => g.status !== 'done')
  const nearEnd = timing.kind === 'finished' || (timing.kind === 'current' && timing.daysLeft <= 7)
  const [open, setOpen] = useState(nearEnd || saved !== undefined)
  const [form, setForm] = useState<ReviewInput>({
    wentWell: saved?.wentWell ?? '',
    didntWork: saved?.didntWork ?? '',
    carryForward: saved?.carryForward ?? '',
  })
  const [justSaved, setJustSaved] = useState(false)
  const [confirmCarry, setConfirmCarry] = useState(false)
  const baseId = useId()

  const dirty = QUESTIONS.some((q) => form[q.key].trim() !== (saved?.[q.key] ?? ''))
  const submit = (e: FormEvent) => {
    e.preventDefault()
    update((d) => saveReview(d, chapter.id, form))
    setJustSaved(true)
    setTimeout(() => setJustSaved(false), 2000)
  }

  return (
    <Card>
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
          <NotebookPen className="size-5" aria-hidden />
        </span>
        <div className="flex-1">
          <h3 className="text-lg font-semibold">Chapter review</h3>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            {timing.kind === 'finished'
              ? 'This chapter is over. Take five minutes to look back before the next one.'
              : timing.kind === 'current' && timing.daysLeft <= 7
                ? `This chapter ends in ${timing.daysLeft} ${timing.daysLeft === 1 ? 'day' : 'days'} — a good moment to reflect.`
                : 'Reflect at the end of the chapter: what worked, what didn’t, what you’ll change.'}
          </p>
        </div>
      </div>

      {!open ? (
        <button type="button" className={`${ui.button} ${ui.secondary} mt-4`} onClick={() => setOpen(true)}>
          Write a review
        </button>
      ) : (
        <form onSubmit={submit} className="mt-5 space-y-4">
          {QUESTIONS.map((q) => (
            <div key={q.key}>
              <label htmlFor={`${baseId}-${q.key}`} className={ui.label}>{q.label}</label>
              <textarea
                id={`${baseId}-${q.key}`}
                className={`${ui.input} min-h-20 resize-y`}
                rows={3}
                value={form[q.key]}
                onChange={(e) => setForm((f) => ({ ...f, [q.key]: e.target.value }))}
                placeholder={q.placeholder}
                maxLength={REVIEW_TEXT_MAX}
              />
            </div>
          ))}
          <div className="flex items-center gap-3">
            <button type="submit" className={`${ui.button} ${ui.primary}`} disabled={!dirty}>Save review</button>
            <span className="flex items-center gap-1 text-sm text-stone-500" aria-live="polite">
              {justSaved && (
                <>
                  <Check className="size-4 text-emerald-600" aria-hidden /> Saved
                </>
              )}
            </span>
          </div>
        </form>
      )}

      {next && unfinished.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-stone-50 p-4 dark:bg-stone-800/50">
          <p className="text-sm">
            <span className="font-medium">{unfinished.length} unfinished {unfinished.length === 1 ? 'goal' : 'goals'}</span> in this chapter.
          </p>
          <button type="button" className={`${ui.button} ${ui.secondary}`} onClick={() => setConfirmCarry(true)}>
            Move to {chapterLabel(chapters, next)} <ArrowRight className="size-4" aria-hidden />
          </button>
        </div>
      )}

      <ConfirmDialog
        open={confirmCarry}
        title="Carry goals forward?"
        confirmLabel="Move goals"
        onCancel={() => setConfirmCarry(false)}
        onConfirm={() => {
          update((d) => carryForwardGoals(d, chapter.id))
          setConfirmCarry(false)
          if (next) toast(`${unfinished.length} ${unfinished.length === 1 ? 'goal' : 'goals'} moved to ${chapterLabel(chapters, next)}`, '➡️')
        }}
      >
        <p>These will move to {next ? chapterLabel(chapters, next) : 'the next chapter'}:</p>
        <ul className="mt-2 list-disc pl-5">
          {unfinished.map((g) => (
            <li key={g.id}>{g.title}</li>
          ))}
        </ul>
      </ConfirmDialog>
    </Card>
  )
}
