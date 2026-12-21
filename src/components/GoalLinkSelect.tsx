import type { YearlyGoal } from '../lib/types'
import { ui } from '../lib/ui'

/** Dropdown to link something to one of the yearly goals. */
export function GoalLinkSelect({ id, goals, value, onChange, className = '' }: {
  id?: string
  goals: YearlyGoal[]
  value: string | null
  onChange: (id: string | null) => void
  className?: string
}) {
  return (
    <select id={id} className={`${ui.input} ${className}`} value={value ?? ''} onChange={(e) => onChange(e.target.value || null)}>
      <option value="">No yearly goal</option>
      {goals.map((g) => (
        <option key={g.id} value={g.id}>
          {g.title}
        </option>
      ))}
    </select>
  )
}
