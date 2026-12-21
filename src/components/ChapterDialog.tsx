import { useId, useState, type FormEvent } from 'react'
import { CHAPTER_FOCUS_MAX, CHAPTER_TITLE_MAX, chapterNumber, endDateLimits, setChapterEnd, updateChapterInfo } from '../lib/chapters'
import { addDaysISO, formatShort, isISODate } from '../lib/dates'
import type { Chapter } from '../lib/types'
import { ui } from '../lib/ui'
import { usePlanStore } from '../store/usePlanStore'
import { Modal } from './Modal'

/** Edit a chapter's name, focus and end date. */
export function ChapterDialog({ chapter, onClose }: { chapter: Chapter | null; onClose: () => void }) {
  const chapters = usePlanStore((s) => s.chapters)
  return (
    <Modal open={chapter !== null} onClose={onClose} title={chapter ? `Edit chapter ${chapterNumber(chapters, chapter.id)}` : ''}>
      {chapter && <ChapterForm key={chapter.id} chapter={chapter} onDone={onClose} />}
    </Modal>
  )
}

function ChapterForm({ chapter, onDone }: { chapter: Chapter; onDone: () => void }) {
  const chapters = usePlanStore((s) => s.chapters)
  const update = usePlanStore((s) => s.update)
  const limits = endDateLimits(chapters, chapter.id)
  const ids = { title: useId(), focus: useId(), end: useId() }
  const [title, setTitle] = useState(chapter.title)
  const [focus, setFocus] = useState(chapter.focus)
  const [end, setEnd] = useState(chapter.endDate)
  const endValid = !limits || (isISODate(end) && end >= limits.min && end <= limits.max)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!endValid) return
    update((d) => {
      const next = updateChapterInfo(d, chapter.id, title, focus)
      return limits ? setChapterEnd(next, chapter.id, end) : next
    })
    onDone()
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <label htmlFor={ids.title} className={ui.label}>
          Chapter name <span className="font-normal text-stone-400">(optional)</span>
        </label>
        <input id={ids.title} className={ui.input} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={CHAPTER_TITLE_MAX} placeholder="e.g. Foundation" autoFocus />
      </div>
      <div>
        <label htmlFor={ids.focus} className={ui.label}>
          Focus <span className="font-normal text-stone-400">(optional)</span>
        </label>
        <input id={ids.focus} className={ui.input} value={focus} onChange={(e) => setFocus(e.target.value)} maxLength={CHAPTER_FOCUS_MAX} placeholder="What is this chapter mainly about?" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className={ui.label}>Starts</p>
          <p className="py-2.5 text-[15px]">{formatShort(chapter.startDate)}</p>
        </div>
        <div>
          <label htmlFor={ids.end} className={ui.label}>Ends</label>
          {limits ? (
            <input id={ids.end} type="date" className={ui.input} value={end} min={limits.min} max={limits.max} onChange={(e) => setEnd(e.target.value)} aria-invalid={!endValid} />
          ) : (
            <p className="py-2.5 text-[15px]">{formatShort(chapter.endDate)}</p>
          )}
        </div>
      </div>
      <p className={ui.hint}>
        {limits
          ? endValid
            ? `The next chapter will start on ${formatShort(addDaysISO(end, 1))}. Choose between ${formatShort(limits.min)} and ${formatShort(limits.max)} so every chapter stays at least 2 weeks long.`
            : `Choose a date between ${formatShort(limits.min)} and ${formatShort(limits.max)}.`
          : 'The last chapter always ends on December 31. To change its start, edit the chapter before it.'}
      </p>
      <div className="flex justify-end gap-2">
        <button type="button" className={`${ui.button} ${ui.secondary}`} onClick={onDone}>Cancel</button>
        <button type="submit" className={`${ui.button} ${ui.primary}`} disabled={!endValid}>Save changes</button>
      </div>
    </form>
  )
}
