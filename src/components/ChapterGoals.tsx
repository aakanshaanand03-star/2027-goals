import { AnimatePresence, motion } from 'framer-motion'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { addChapterGoal, deleteChapterGoal, goalsOfChapter, toggleChapterGoal, updateChapterGoal } from '../lib/chapterGoals'
import { COLORS } from '../lib/colors'
import { GOAL_TITLE_MAX } from '../lib/planData'
import type { Chapter, ChapterGoal, YearlyGoal } from '../lib/types'
import { ui } from '../lib/ui'
import { usePlanStore } from '../store/usePlanStore'
import { Card } from './Card'
import { CheckButton } from './CheckButton'
import { ConfirmDialog } from './ConfirmDialog'
import { GoalLinkSelect } from './GoalLinkSelect'
import { Modal } from './Modal'
import { ProgressBar } from './ProgressBar'
import { useProgress } from '../hooks/useProgress'
import { celebrate } from '../lib/celebrate'
import { toast } from '../store/useToasts'

/** The short-term goals of one chapter, grouped by the yearly goal they support. */
export function ChapterGoals({ chapter }: { chapter: Chapter }) {
  const plan = usePlanStore()
  const { update, goals: yearly, categories } = plan
  const goals = goalsOfChapter(plan, chapter.id)
  const [editing, setEditing] = useState<ChapterGoal | null>(null)
  const [deleting, setDeleting] = useState<ChapterGoal | null>(null)
  const progress = useProgress()

  // Groups in the same order as the yearly goals, then "not linked" last.
  const groups: { goal: YearlyGoal | null; items: ChapterGoal[] }[] = [
    ...yearly.map((y) => ({ goal: y, items: goals.filter((g) => g.yearlyGoalId === y.id) })),
    { goal: null, items: goals.filter((g) => g.yearlyGoalId === null) },
  ].filter((group) => group.items.length > 0)
  const done = goals.filter((g) => g.status === 'done').length

  return (
    <Card>
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">Chapter goals</h3>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            {goals.length === 0 ? 'What do you want to finish in this chapter?' : `${done} of ${goals.length} done`}
          </p>
        </div>
      </div>

      <AddChapterGoal chapterId={chapter.id} yearly={yearly} onAdd={(title, link) => update((d) => addChapterGoal(d, chapter.id, title, link))} />

      <div className="mt-5 space-y-5">
        {groups.map(({ goal, items }) => {
          const category = goal?.categoryId ? categories.find((c) => c.id === goal.categoryId) : undefined
          return (
            <section key={goal?.id ?? 'none'}>
              <h4 className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-wide text-stone-500 uppercase">
                <span className={`size-2 rounded-full ${category ? COLORS[category.color].dot : COLORS.stone.dot}`} aria-hidden />
                {goal ? goal.title : 'Not linked to a yearly goal'}
              </h4>
              <ul className="space-y-2">
                <AnimatePresence initial={false}>
                  {items.map((g) => (
                    <motion.li
                      key={g.id}
                      layout
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, height: 0 }}
                      className="group flex items-center gap-3 rounded-xl border border-stone-100 bg-stone-50/60 px-3 py-2.5 dark:border-stone-800 dark:bg-stone-800/30"
                    >
                      <CheckButton
                        size="sm"
                        checked={g.status === 'done'}
                        onToggle={() => {
                          update((d) => toggleChapterGoal(d, g.id))
                          if (g.status !== 'done') {
                            celebrate('small')
                            toast(`Chapter goal done: ${g.title}`, '✅')
                          }
                        }}
                        label={g.status === 'done' ? `Mark "${g.title}" as not done` : `Mark "${g.title}" as done`}
                      />
                      <div className="min-w-0 flex-1">
                        <p className={`text-sm break-words ${g.status === 'done' ? 'text-stone-400 line-through' : ''}`}>{g.title}</p>
                        <ProgressBar value={progress.chapterGoal(g.id)} className="mt-1.5 max-w-48" size="xs" />
                      </div>
                      <div className="flex shrink-0 sm:opacity-0 sm:transition sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
                        <button type="button" className={ui.ghostIcon} onClick={() => setEditing(g)} aria-label={`Edit "${g.title}"`}>
                          <Pencil className="size-4" aria-hidden />
                        </button>
                        <button type="button" className={`${ui.ghostIcon} hover:!text-rose-600`} onClick={() => setDeleting(g)} aria-label={`Delete "${g.title}"`}>
                          <Trash2 className="size-4" aria-hidden />
                        </button>
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </section>
          )
        })}
      </div>

      <Modal open={editing !== null} onClose={() => setEditing(null)} title="Edit chapter goal">
        {editing && (
          <EditChapterGoal
            key={editing.id}
            goal={editing}
            yearly={yearly}
            onSave={(title, link) => {
              update((d) => updateChapterGoal(d, editing.id, title, link))
              setEditing(null)
            }}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        title="Delete this chapter goal?"
        confirmLabel="Delete"
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) update((d) => deleteChapterGoal(d, deleting.id))
          setDeleting(null)
        }}
      >
        “{deleting?.title}” will be removed. Daily tasks linked to it are kept.
      </ConfirmDialog>
    </Card>
  )
}

function AddChapterGoal({ chapterId, yearly, onAdd }: {
  chapterId: string
  yearly: YearlyGoal[]
  onAdd: (title: string, link: string | null) => void
}) {
  const [title, setTitle] = useState('')
  const [link, setLink] = useState<string | null>(yearly[0]?.id ?? null)
  const ids = { title: useId(), link: useId() }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    onAdd(title, link)
    setTitle('')
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row" key={chapterId}>
      <label htmlFor={ids.title} className="sr-only">New chapter goal</label>
      <input id={ids.title} className={`${ui.input} sm:flex-1`} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Finish 150 DSA problems" maxLength={GOAL_TITLE_MAX} />
      <label htmlFor={ids.link} className="sr-only">Supports yearly goal</label>
      <GoalLinkSelect id={ids.link} goals={yearly} value={link} onChange={setLink} className="sm:w-56" />
      <button type="submit" className={`${ui.button} ${ui.primary}`} disabled={!title.trim()}>
        <Plus className="size-4" aria-hidden /> Add
      </button>
    </form>
  )
}

function EditChapterGoal({ goal, yearly, onSave, onCancel }: {
  goal: ChapterGoal
  yearly: YearlyGoal[]
  onSave: (title: string, link: string | null) => void
  onCancel: () => void
}) {
  const [title, setTitle] = useState(goal.title)
  const [link, setLink] = useState(goal.yearlyGoalId)
  const ids = { title: useId(), link: useId() }
  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault()
        if (title.trim()) onSave(title, link)
      }}
    >
      <div>
        <label htmlFor={ids.title} className={ui.label}>Goal</label>
        <input id={ids.title} className={ui.input} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={GOAL_TITLE_MAX} autoFocus />
      </div>
      <div>
        <label htmlFor={ids.link} className={ui.label}>Supports yearly goal</label>
        <GoalLinkSelect id={ids.link} goals={yearly} value={link} onChange={setLink} />
      </div>
      <div className="flex justify-end gap-2">
        <button type="button" className={`${ui.button} ${ui.secondary}`} onClick={onCancel}>Cancel</button>
        <button type="submit" className={`${ui.button} ${ui.primary}`} disabled={!title.trim()}>Save changes</button>
      </div>
    </form>
  )
}
