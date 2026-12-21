import { useId, useState, type FormEvent } from 'react'
import { GOAL_TEXT_MAX, GOAL_TITLE_MAX } from '../lib/planData'
import type { GoalInput, YearlyGoal } from '../lib/types'
import { ui } from '../lib/ui'
import { PLAN_YEAR } from '../lib/year'
import { usePlanStore } from '../store/usePlanStore'
import { CategoryPicker } from './CategoryPicker'
import { Modal } from './Modal'

/** Add a new yearly goal, or edit `goal` if one is given. */
export function GoalDialog({ open, goal, defaultCategoryId, onClose }: {
  open: boolean
  goal?: YearlyGoal
  defaultCategoryId?: string | null
  onClose: () => void
}) {
  return (
    <Modal open={open} onClose={onClose} title={goal ? 'Edit goal' : 'New yearly goal'}>
      {/* key: start with fresh fields each time the dialog opens for a different goal */}
      <GoalForm key={goal?.id ?? 'new'} goal={goal} defaultCategoryId={defaultCategoryId} onDone={onClose} />
    </Modal>
  )
}

function GoalForm({ goal, defaultCategoryId, onDone }: { goal?: YearlyGoal; defaultCategoryId?: string | null; onDone: () => void }) {
  const categories = usePlanStore((s) => s.categories)
  const addGoal = usePlanStore((s) => s.addGoal)
  const updateGoal = usePlanStore((s) => s.updateGoal)
  const ids = { title: useId(), why: useId(), target: useId(), category: useId() }

  const [form, setForm] = useState<GoalInput>({
    title: goal?.title ?? '',
    why: goal?.why ?? '',
    target: goal?.target ?? '',
    categoryId: goal ? goal.categoryId : (defaultCategoryId ?? categories[0]?.id ?? null),
  })
  const set = <K extends keyof GoalInput>(key: K, value: GoalInput[K]) => setForm((f) => ({ ...f, [key]: value }))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) return
    if (goal) updateGoal(goal.id, form)
    else addGoal(form)
    onDone()
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <label htmlFor={ids.title} className={ui.label}>Goal</label>
        <input
          id={ids.title}
          className={ui.input}
          value={form.title}
          onChange={(e) => set('title', e.target.value)}
          placeholder={`What do you want to achieve in ${PLAN_YEAR}?`}
          maxLength={GOAL_TITLE_MAX}
          autoFocus
          required
        />
      </div>

      <div>
        <p id={ids.category} className={ui.label}>Category</p>
        <CategoryPicker categories={categories} value={form.categoryId} onChange={(id) => set('categoryId', id)} labelledBy={ids.category} />
      </div>

      <div>
        <label htmlFor={ids.why} className={ui.label}>
          Why it matters <span className="font-normal text-stone-400">(optional)</span>
        </label>
        <textarea
          id={ids.why}
          className={`${ui.input} min-h-20 resize-y`}
          value={form.why}
          onChange={(e) => set('why', e.target.value)}
          placeholder="Your reason will remind you to keep going on hard days."
          maxLength={GOAL_TEXT_MAX}
          rows={3}
        />
      </div>

      <div>
        <label htmlFor={ids.target} className={ui.label}>
          Target <span className="font-normal text-stone-400">(optional)</span>
        </label>
        <input
          id={ids.target}
          className={ui.input}
          value={form.target}
          onChange={(e) => set('target', e.target.value)}
          placeholder="e.g. 10 km, 24 books, ₹1,00,000"
          maxLength={GOAL_TITLE_MAX}
        />
        <p className={ui.hint}>A number makes it easier to know when you’ve made it.</p>
      </div>

      <div className="flex justify-end gap-2 pt-1">
        <button type="button" className={`${ui.button} ${ui.secondary}`} onClick={onDone}>Cancel</button>
        <button type="submit" className={`${ui.button} ${ui.primary}`} disabled={!form.title.trim()}>
          {goal ? 'Save changes' : 'Add goal'}
        </button>
      </div>
    </form>
  )
}
