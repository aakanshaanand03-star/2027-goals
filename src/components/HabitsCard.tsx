import { Flame, Pencil, Plus, Trash2 } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { formatShort, fromISODate, type ISODate } from '../lib/dates'
import { addHabit, bestStreak, currentStreak, deleteHabit, isDoneOn, lastDays, toggleHabitOn, updateHabit } from '../lib/habits'
import { GOAL_TITLE_MAX } from '../lib/planData'
import type { Habit, YearlyGoal } from '../lib/types'
import { ui } from '../lib/ui'
import { usePlanStore } from '../store/usePlanStore'
import { Card } from './Card'
import { CheckButton } from './CheckButton'
import { ConfirmDialog } from './ConfirmDialog'
import { GoalLinkSelect } from './GoalLinkSelect'
import { Modal } from './Modal'

/** Daily habits for `date`, each with its streak and the last 7 days. */
export function HabitsCard({ date, today, onTicked }: { date: ISODate; today: ISODate; onTicked?: (habit: Habit) => void }) {
  const habits = usePlanStore((s) => s.habits)
  const yearly = usePlanStore((s) => s.goals)
  const update = usePlanStore((s) => s.update)
  const [editing, setEditing] = useState<Habit | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Habit | null>(null)
  const future = date > today

  const toggle = (h: Habit) => {
    const willBeDone = !isDoneOn(h, date)
    update((d) => toggleHabitOn(d, h.id, date, today))
    if (willBeDone) {
      const after = usePlanStore.getState().habits.find((x) => x.id === h.id)
      if (after) onTicked?.(after)
    }
  }

  return (
    <Card className="!p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">Daily habits</h2>
          {future && habits.length > 0 && <p className="text-xs text-stone-500">You can tick habits on the day itself.</p>}
        </div>
        <button type="button" className={`${ui.button} ${ui.secondary} py-1.5`} onClick={() => setEditing('new')}>
          <Plus className="size-4" aria-hidden /> Habit
        </button>
      </div>

      {habits.length === 0 ? (
        <p className="text-sm text-stone-600 dark:text-stone-400">Small things you want to do every day, like “Read 20 minutes” or “Drink 8 glasses of water”.</p>
      ) : (
        <ul className="divide-y divide-stone-100 dark:divide-stone-800">
          {habits.map((h) => {
            const streak = currentStreak(h, today)
            const best = bestStreak(h)
            return (
              <li key={h.id} className="group flex items-center gap-3 py-2.5">
                {future ? (
                  <span className="size-7 shrink-0 rounded-full border-2 border-dashed border-stone-200 dark:border-stone-700" aria-hidden />
                ) : (
                  <CheckButton checked={isDoneOn(h, date)} onToggle={() => toggle(h)} label={isDoneOn(h, date) ? `Untick "${h.title}"` : `Tick "${h.title}"`} />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium break-words">{h.title}</p>
                  <WeekDots habit={h} today={today} />
                </div>
                <div className="text-right" title={`Best streak: ${best} ${best === 1 ? 'day' : 'days'}`}>
                  <p className={`flex items-center justify-end gap-1 text-sm font-semibold tabular-nums ${streak > 0 ? 'text-orange-600 dark:text-orange-400' : 'text-stone-400'}`}>
                    <Flame className="size-4" aria-hidden />
                    {streak}
                    <span className="sr-only">{streak === 1 ? 'day' : 'days'} in a row</span>
                  </p>
                  <p className="text-[11px] text-stone-500">best {best}</p>
                </div>
                <div className="flex shrink-0 sm:opacity-0 sm:transition sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
                  <button type="button" className={ui.ghostIcon} onClick={() => setEditing(h)} aria-label={`Edit "${h.title}"`}>
                    <Pencil className="size-4" aria-hidden />
                  </button>
                  <button type="button" className={`${ui.ghostIcon} hover:!text-rose-600`} onClick={() => setDeleting(h)} aria-label={`Delete "${h.title}"`}>
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing === 'new' ? 'New daily habit' : 'Edit habit'}>
        {editing && (
          <HabitForm
            key={editing === 'new' ? 'new' : editing.id}
            habit={editing === 'new' ? undefined : editing}
            yearly={yearly}
            onSave={(title, link) => {
              update((d) => (editing === 'new' ? addHabit(d, title, link) : updateHabit(d, editing.id, title, link)))
              setEditing(null)
            }}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        title="Delete this habit?"
        confirmLabel="Delete habit"
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) update((d) => deleteHabit(d, deleting.id))
          setDeleting(null)
        }}
      >
        “{deleting?.title}” and its streak history will be removed.
      </ConfirmDialog>
    </Card>
  )
}

/** Seven small dots for the last 7 days (filled = done). */
function WeekDots({ habit, today }: { habit: Habit; today: ISODate }) {
  const days = lastDays(today, 7)
  const doneCount = days.filter((d) => isDoneOn(habit, d)).length
  return (
    <div className="mt-1 flex items-center gap-1" role="img" aria-label={`Done ${doneCount} of the last 7 days`}>
      {days.map((d) => (
        <span
          key={d}
          title={`${formatShort(d)}${isDoneOn(habit, d) ? ' ✓' : ''}`}
          className={`flex size-4 items-center justify-center rounded text-[9px] font-medium ${
            isDoneOn(habit, d) ? 'bg-emerald-500 text-white' : 'bg-stone-100 text-stone-400 dark:bg-stone-800'
          } ${d === today ? 'ring-1 ring-stone-400' : ''}`}
        >
          {fromISODate(d).toLocaleDateString(undefined, { weekday: 'narrow' })}
        </span>
      ))}
    </div>
  )
}

function HabitForm({ habit, yearly, onSave, onCancel }: {
  habit?: Habit
  yearly: YearlyGoal[]
  onSave: (title: string, link: string | null) => void
  onCancel: () => void
}) {
  const [title, setTitle] = useState(habit?.title ?? '')
  const [link, setLink] = useState<string | null>(habit?.yearlyGoalId ?? null)
  const ids = { title: useId(), link: useId() }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (title.trim()) onSave(title, link)
  }
  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <label htmlFor={ids.title} className={ui.label}>Habit</label>
        <input id={ids.title} className={ui.input} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Read 20 minutes" maxLength={GOAL_TITLE_MAX} autoFocus />
      </div>
      <div>
        <label htmlFor={ids.link} className={ui.label}>
          Supports yearly goal <span className="font-normal text-stone-400">(optional)</span>
        </label>
        <GoalLinkSelect id={ids.link} goals={yearly} value={link} onChange={setLink} />
      </div>
      <div className="flex justify-end gap-2">
        <button type="button" className={`${ui.button} ${ui.secondary}`} onClick={onCancel}>Cancel</button>
        <button type="submit" className={`${ui.button} ${ui.primary}`} disabled={!title.trim()}>{habit ? 'Save changes' : 'Add habit'}</button>
      </div>
    </form>
  )
}
