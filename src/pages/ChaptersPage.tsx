import { CalendarRange, Pencil, Scissors, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Card } from '../components/Card'
import { ChapterDialog } from '../components/ChapterDialog'
import { ChapterGoals } from '../components/ChapterGoals'
import { ChapterReview } from '../components/ChapterReview'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { Modal } from '../components/Modal'
import { ProgressBar } from '../components/ProgressBar'
import { useProgress } from '../hooks/useProgress'
import { PageHeader } from '../components/PageHeader'
import { TemplatePicker } from '../components/TemplatePicker'
import { Timeline } from '../components/Timeline'
import { applyTemplate, canSplit, chapterForDate, chapterLabel, chapterTiming, deleteChapter, splitChapter, type ChapterTiming } from '../lib/chapters'
import { formatRange, lengthInDays, todayISO } from '../lib/dates'
import type { Chapter } from '../lib/types'
import { ui } from '../lib/ui'
import { PLAN_YEAR } from '../lib/year'
import { usePlanStore } from '../store/usePlanStore'

export function ChaptersPage() {
  const chapters = usePlanStore((s) => s.chapters)
  const update = usePlanStore((s) => s.update)
  const [params, setParams] = useSearchParams()
  const [editing, setEditing] = useState<Chapter | null>(null)
  const [deleting, setDeleting] = useState<Chapter | null>(null)
  const [changingTemplate, setChangingTemplate] = useState(false)
  const today = todayISO()

  const selected =
    chapters.find((c) => c.id === params.get('chapter')) ?? chapterForDate(chapters, today) ?? chapters[0]
  const select = (id: string) => setParams({ chapter: id }, { replace: true })
  const pickTemplate = (months: number) => {
    update((d) => applyTemplate(d, PLAN_YEAR, months))
    setParams({}, { replace: true })
    setChangingTemplate(false)
  }

  if (chapters.length === 0) {
    return (
      <>
        <PageHeader eyebrow="Your year, in parts" title="Chapters">
          Split {PLAN_YEAR} into chapters of 2–3 months, each with its own short-term goals. Pick a starting point — you can
          change every date afterwards.
        </PageHeader>
        <TemplatePicker onPick={pickTemplate} />
      </>
    )
  }

  return (
    <>
      <PageHeader eyebrow="Your year, in parts" title="Chapters">
        Tap a chapter to see its goals. Edit a chapter to change its dates — the next one moves with it.
      </PageHeader>

      <div className="space-y-6">
        <Card>
          <Timeline chapters={chapters} selectedId={selected?.id} onSelect={select} />
        </Card>

        {selected && (
          <ChapterHeader
            key={selected.id}
            chapter={selected}
            chapters={chapters}
            timing={chapterTiming(selected, today)}
            onEdit={() => setEditing(selected)}
            onSplit={() => update((d) => splitChapter(d, selected.id))}
            onDelete={() => setDeleting(selected)}
          />
        )}
        {selected && <ChapterGoals key={`goals-${selected.id}`} chapter={selected} />}
        {selected && <ChapterReview key={`review-${selected.id}`} chapter={selected} timing={chapterTiming(selected, today)} />}

        <div className="flex justify-center pt-4">
          <button type="button" className="text-sm text-stone-500 underline-offset-4 hover:text-stone-800 hover:underline dark:hover:text-stone-200" onClick={() => setChangingTemplate(true)}>
            Start over with a different split
          </button>
        </div>
      </div>

      <ChapterDialog chapter={editing} onClose={() => setEditing(null)} />

      <ConfirmDialog
        open={deleting !== null}
        title={`Remove ${deleting ? chapterLabel(chapters, deleting) : ''}?`}
        confirmLabel="Remove chapter"
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) update((d) => deleteChapter(d, deleting.id))
          setDeleting(null)
          setParams({}, { replace: true })
        }}
      >
        {chapters.length > 1
          ? 'Its days and goals join the neighbouring chapter. Its review is removed.'
          : 'This is your only chapter. Its goals and review will be removed.'}
      </ConfirmDialog>

      <Modal open={changingTemplate} onClose={() => setChangingTemplate(false)} title="Split the year differently">
        <p className="mb-4 text-sm text-stone-600 dark:text-stone-400">
          Your chapter goals move into the new chapter that covers their old start date. Chapter reviews are removed.
        </p>
        <TemplatePicker onPick={pickTemplate} />
      </Modal>
    </>
  )
}

function ChapterHeader({ chapter, chapters, timing, onEdit, onSplit, onDelete }: {
  chapter: Chapter
  chapters: Chapter[]
  timing: ChapterTiming
  onEdit: () => void
  onSplit: () => void
  onDelete: () => void
}) {
  const days = lengthInDays(chapter.startDate, chapter.endDate)
  const goalsPercent = useProgress().chapter(chapter.id)
  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <TimingBadge timing={timing} />
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">{chapterLabel(chapters, chapter)}</h2>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-stone-600 dark:text-stone-400">
            <CalendarRange className="size-4" aria-hidden />
            {formatRange(chapter.startDate, chapter.endDate)} · {days} days
          </p>
          {chapter.focus && <p className="mt-3 text-stone-700 dark:text-stone-300">{chapter.focus}</p>}
        </div>
        <div className="flex gap-1">
          <button type="button" className={ui.ghostIcon} onClick={onEdit} aria-label="Edit chapter" title="Edit name and dates">
            <Pencil className="size-4" aria-hidden />
          </button>
          <button type="button" className={ui.ghostIcon} onClick={onSplit} disabled={!canSplit(chapter)} aria-label="Split chapter in two" title={canSplit(chapter) ? 'Split in two' : 'Too short to split'}>
            <Scissors className="size-4" aria-hidden />
          </button>
          <button type="button" className={`${ui.ghostIcon} hover:!text-rose-600`} onClick={onDelete} aria-label="Remove chapter" title="Remove chapter">
            <Trash2 className="size-4" aria-hidden />
          </button>
        </div>
      </div>
      {goalsPercent !== null && (
        <div className="mt-4 flex items-center gap-3">
          <ProgressBar value={goalsPercent} label="Chapter goals progress" size="md" className="flex-1" />
          <span className="text-sm font-medium tabular-nums">{goalsPercent}%</span>
        </div>
      )}
      {timing.kind === 'current' && (
        <div className="mt-4">
          <div className="h-1.5 overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800">
            <div className="h-full rounded-full bg-accent-500" style={{ width: `${(timing.dayNumber / timing.totalDays) * 100}%` }} />
          </div>
          <p className="mt-1.5 text-xs text-stone-500">
            Day {timing.dayNumber} of {timing.totalDays} · {timing.daysLeft} {timing.daysLeft === 1 ? 'day' : 'days'} left
          </p>
        </div>
      )}
    </Card>
  )
}

function TimingBadge({ timing }: { timing: ChapterTiming }) {
  const styles = {
    current: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
    upcoming: 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
    finished: 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300',
  }
  const text =
    timing.kind === 'current' ? 'Current chapter' : timing.kind === 'upcoming' ? `Starts in ${timing.startsIn} ${timing.startsIn === 1 ? 'day' : 'days'}` : 'Finished'
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[timing.kind]}`}>{text}</span>
}
