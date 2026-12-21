import { AnimatePresence, Reorder, useDragControls } from 'framer-motion'
import { GripVertical, Pencil, Target, Trash2 } from 'lucide-react'
import type { KeyboardEvent } from 'react'
import type { ChapterGoal, Task } from '../lib/types'
import { ui } from '../lib/ui'
import { CheckButton } from './CheckButton'

/** A day's tasks. Drag the handle (or focus it and press ↑ / ↓) to reorder. */
export function TaskList({ tasks, chapterGoals, onToggle, onEdit, onDelete, onReorder, onMove }: {
  tasks: Task[]
  chapterGoals: ChapterGoal[]
  onToggle: (t: Task) => void
  onEdit: (t: Task) => void
  onDelete: (t: Task) => void
  onReorder: (ids: string[]) => void
  onMove: (t: Task, direction: -1 | 1) => void
}) {
  const goalTitle = (id: string | null) => (id ? chapterGoals.find((g) => g.id === id)?.title : undefined)
  return (
    <Reorder.Group as="ul" axis="y" values={tasks.map((t) => t.id)} onReorder={onReorder} className="space-y-2">
      <AnimatePresence initial={false}>
        {tasks.map((t) => (
          <TaskRow key={t.id} task={t} goalTitle={goalTitle(t.chapterGoalId)} onToggle={() => onToggle(t)} onEdit={() => onEdit(t)} onDelete={() => onDelete(t)} onMove={(d) => onMove(t, d)} />
        ))}
      </AnimatePresence>
    </Reorder.Group>
  )
}

function TaskRow({ task, goalTitle, onToggle, onEdit, onDelete, onMove }: {
  task: Task
  goalTitle?: string
  onToggle: () => void
  onEdit: () => void
  onDelete: () => void
  onMove: (direction: -1 | 1) => void
}) {
  const controls = useDragControls()
  const onHandleKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      onMove(e.key === 'ArrowUp' ? -1 : 1)
    }
  }
  return (
    <Reorder.Item
      as="li"
      value={task.id}
      dragListener={false}
      dragControls={controls}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20, transition: { duration: 0.15 } }}
      className="group flex items-center gap-2 rounded-xl border border-stone-200/80 bg-white py-2.5 pr-2 pl-1 shadow-sm dark:border-stone-800 dark:bg-stone-900"
    >
      <button
        type="button"
        className="cursor-grab touch-none rounded-md p-1 text-stone-300 hover:text-stone-500 active:cursor-grabbing dark:text-stone-600"
        onPointerDown={(e) => controls.start(e)}
        onKeyDown={onHandleKey}
        aria-label={`Reorder "${task.title}" (use arrow keys)`}
      >
        <GripVertical className="size-4" aria-hidden />
      </button>
      <CheckButton checked={task.done} onToggle={onToggle} label={task.done ? `Mark "${task.title}" as not done` : `Mark "${task.title}" as done`} />
      <div className="min-w-0 flex-1 px-1">
        <p className={`break-words transition-colors ${task.done ? 'text-stone-400 line-through' : ''}`}>{task.title}</p>
        {goalTitle && (
          <p className="mt-0.5 flex items-center gap-1 text-xs text-accent-600 dark:text-accent-400">
            <Target className="size-3" aria-hidden /> {goalTitle}
          </p>
        )}
      </div>
      <div className="flex shrink-0 sm:opacity-0 sm:transition sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
        <button type="button" className={ui.ghostIcon} onClick={onEdit} aria-label={`Edit "${task.title}"`}>
          <Pencil className="size-4" aria-hidden />
        </button>
        <button type="button" className={`${ui.ghostIcon} hover:!text-rose-600`} onClick={onDelete} aria-label={`Delete "${task.title}"`}>
          <Trash2 className="size-4" aria-hidden />
        </button>
      </div>
    </Reorder.Item>
  )
}
