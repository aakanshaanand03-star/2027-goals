import { COLORS } from '../lib/colors'
import type { Category, YearlyGoal } from '../lib/types'

export type Filter = 'all' | 'none' | string

/** "All · Career 2 · Health 1 …" chips that filter the goal list. Only shows categories in use. */
export function CategoryFilter({ categories, goals, value, onChange }: {
  categories: Category[]
  goals: YearlyGoal[]
  value: Filter
  onChange: (f: Filter) => void
}) {
  const count = (id: string | null) => goals.filter((g) => g.categoryId === id).length
  const chips = [
    { id: 'all', label: 'All', n: goals.length, dot: '' },
    ...categories.filter((c) => count(c.id) > 0).map((c) => ({ id: c.id, label: c.name, n: count(c.id), dot: COLORS[c.color].dot })),
    ...(count(null) > 0 ? [{ id: 'none', label: 'No category', n: count(null), dot: COLORS.stone.dot }] : []),
  ]
  if (chips.length <= 2) return null // only "All" + one category: filtering adds nothing

  return (
    <div role="group" aria-label="Filter by category" className="flex gap-2 overflow-x-auto pb-1">
      {chips.map((c) => {
        const active = value === c.id
        return (
          <button
            key={c.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(c.id)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition ${
              active
                ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-900'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700'
            }`}
          >
            {c.dot && <span className={`size-2 rounded-full ${c.dot}`} aria-hidden />}
            {c.label}
            <span className={active ? 'opacity-70' : 'text-stone-400'}>{c.n}</span>
          </button>
        )
      })}
    </div>
  )
}
