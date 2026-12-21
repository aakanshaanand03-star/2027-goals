import type { ChapterGoal, YearlyGoal } from '../lib/types'
import { ui } from '../lib/ui'

/** Dropdown of a chapter's goals (grouped by yearly goal) for linking a task. */
export function ChapterGoalSelect({ id, options, yearly, value, onChange, className = '' }: {
  id?: string
  options: ChapterGoal[]
  yearly: YearlyGoal[]
  value: string | null
  onChange: (id: string | null) => void
  className?: string
}) {
  const groups = [
    ...yearly.map((y) => ({ label: y.title, items: options.filter((g) => g.yearlyGoalId === y.id) })),
    { label: 'Other', items: options.filter((g) => g.yearlyGoalId === null) },
  ].filter((g) => g.items.length > 0)

  return (
    <select id={id} className={`${ui.input} ${className}`} value={value ?? ''} onChange={(e) => onChange(e.target.value || null)}>
      <option value="">No chapter goal</option>
      {groups.map((g) => (
        <optgroup key={g.label} label={g.label}>
          {g.items.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  )
}
