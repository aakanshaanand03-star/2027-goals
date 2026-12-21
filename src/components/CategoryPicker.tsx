import { Check } from 'lucide-react'
import { COLORS } from '../lib/colors'
import type { Category } from '../lib/types'

/** Row of category chips; pick one or "None". */
export function CategoryPicker({ categories, value, onChange, labelledBy }: {
  categories: Category[]
  value: string | null
  onChange: (id: string | null) => void
  labelledBy: string
}) {
  const options: { id: string | null; name: string; dot: string }[] = [
    ...categories.map((c) => ({ id: c.id, name: c.name, dot: COLORS[c.color].dot })),
    { id: null, name: 'None', dot: COLORS.stone.dot },
  ]
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const active = value === o.id
        return (
          <button
            key={o.id ?? 'none'}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.id)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition ${
              active
                ? 'border-accent-500 bg-accent-50 font-medium text-accent-700 dark:border-accent-400 dark:bg-accent-950 dark:text-accent-200'
                : 'border-stone-200 text-stone-600 hover:border-stone-300 dark:border-stone-700 dark:text-stone-300 dark:hover:border-stone-600'
            }`}
          >
            {active ? <Check className="size-3.5" aria-hidden /> : <span className={`size-2 rounded-full ${o.dot}`} aria-hidden />}
            {o.name}
          </button>
        )
      })}
    </div>
  )
}
