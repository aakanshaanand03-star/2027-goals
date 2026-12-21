import { Check, Pencil, Plus, Trash2, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { COLOR_KEYS, COLORS, type ColorKey } from '../lib/colors'
import { CATEGORY_NAME_MAX, categoryNameTaken } from '../lib/planData'
import type { Category } from '../lib/types'
import { ui } from '../lib/ui'
import { usePlanStore } from '../store/usePlanStore'
import { ConfirmDialog } from './ConfirmDialog'

/** List of categories with rename / recolour / delete, plus a form to add a new one. */
export function CategoryManager() {
  const categories = usePlanStore((s) => s.categories)
  const goals = usePlanStore((s) => s.goals)
  const addCategory = usePlanStore((s) => s.addCategory)
  const updateCategory = usePlanStore((s) => s.updateCategory)
  const deleteCategory = usePlanStore((s) => s.deleteCategory)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const [deleting, setDeleting] = useState<Category | null>(null)
  const goalCount = (id: string) => goals.filter((g) => g.categoryId === id).length

  return (
    <div>
      <ul className="divide-y divide-stone-100 dark:divide-stone-800">
        {categories.map((c) =>
          editingId === c.id ? (
            <li key={c.id} className="py-3">
              <CategoryForm
                initial={c}
                submitLabel="Save"
                onSubmit={(name, color) => {
                  updateCategory(c.id, name, color)
                  setEditingId(null)
                }}
                onCancel={() => setEditingId(null)}
              />
            </li>
          ) : (
            <li key={c.id} className="flex items-center gap-3 py-2.5">
              <span className={`size-3 rounded-full ${COLORS[c.color].dot}`} aria-hidden />
              <span className="flex-1 text-sm font-medium">{c.name}</span>
              <span className="text-xs text-stone-500">
                {goalCount(c.id)} {goalCount(c.id) === 1 ? 'goal' : 'goals'}
              </span>
              <button type="button" className={ui.ghostIcon} onClick={() => setEditingId(c.id)} aria-label={`Edit ${c.name}`}>
                <Pencil className="size-4" aria-hidden />
              </button>
              <button type="button" className={`${ui.ghostIcon} hover:!text-rose-600`} onClick={() => setDeleting(c)} aria-label={`Delete ${c.name}`}>
                <Trash2 className="size-4" aria-hidden />
              </button>
            </li>
          ),
        )}
      </ul>

      <div className="mt-3">
        {adding ? (
          <CategoryForm
            submitLabel="Add"
            onSubmit={(name, color) => {
              addCategory(name, color)
              setAdding(false)
            }}
            onCancel={() => setAdding(false)}
          />
        ) : (
          <button type="button" className={`${ui.button} ${ui.secondary}`} onClick={() => setAdding(true)}>
            <Plus className="size-4" aria-hidden /> New category
          </button>
        )}
      </div>

      <ConfirmDialog
        open={deleting !== null}
        title={`Delete “${deleting?.name}”?`}
        confirmLabel="Delete category"
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) deleteCategory(deleting.id)
          setDeleting(null)
        }}
      >
        {deleting && goalCount(deleting.id) > 0
          ? `Your ${goalCount(deleting.id)} ${goalCount(deleting.id) === 1 ? 'goal' : 'goals'} in this category will be kept, with no category.`
          : 'No goals use this category.'}
      </ConfirmDialog>
    </div>
  )
}

function CategoryForm({ initial, submitLabel, onSubmit, onCancel }: {
  initial?: Category
  submitLabel: string
  onSubmit: (name: string, color: ColorKey) => void
  onCancel: () => void
}) {
  const plan = usePlanStore()
  const [name, setName] = useState(initial?.name ?? '')
  const [color, setColor] = useState<ColorKey>(initial?.color ?? 'teal')
  const duplicate = name.trim() !== '' && categoryNameTaken(plan, name, initial?.id)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (name.trim() && !duplicate) onSubmit(name, color)
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-xl bg-stone-50 p-3 dark:bg-stone-800/50">
      <div className="flex gap-2">
        <input
          className={ui.input}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Category name, e.g. Travel"
          aria-label="Category name"
          aria-invalid={duplicate}
          maxLength={CATEGORY_NAME_MAX}
          autoFocus
        />
        <button type="submit" className={`${ui.button} ${ui.primary}`} disabled={!name.trim() || duplicate}>
          {submitLabel === 'Save' ? <Check className="size-4" aria-hidden /> : <Plus className="size-4" aria-hidden />}
          {submitLabel}
        </button>
        <button type="button" className={ui.ghostIcon + ' size-10'} onClick={onCancel} aria-label="Cancel">
          <X className="size-4" aria-hidden />
        </button>
      </div>
      {duplicate && <p className="text-xs text-rose-600">You already have a category with this name.</p>}
      <div role="radiogroup" aria-label="Colour" className="flex flex-wrap gap-2">
        {COLOR_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={color === key}
            aria-label={COLORS[key].label}
            title={COLORS[key].label}
            onClick={() => setColor(key)}
            className={`grid size-7 place-items-center rounded-full ${COLORS[key].dot} ring-offset-2 transition dark:ring-offset-stone-900 ${
              color === key ? 'ring-2 ring-stone-900 dark:ring-white' : 'hover:scale-110'
            }`}
          >
            {color === key && <Check className="size-3.5 text-white" strokeWidth={3} aria-hidden />}
          </button>
        ))}
      </div>
    </form>
  )
}
