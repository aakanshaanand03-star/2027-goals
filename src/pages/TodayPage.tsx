import { ArrowRightCircle, CalendarCheck, Plus } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Card } from '../components/Card'
import { ChapterGoalSelect } from '../components/ChapterGoalSelect'
import { DateNav } from '../components/DateNav'
import { EmptyState } from '../components/EmptyState'
import { HabitsCard } from '../components/HabitsCard'
import { Modal } from '../components/Modal'
import { PageHeader } from '../components/PageHeader'
import { ProgressBar } from '../components/ProgressBar'
import { TaskList } from '../components/TaskList'
import { useProgress } from '../hooks/useProgress'
import { celebrate } from '../lib/celebrate'
import { currentStreak, STREAK_MILESTONES } from '../lib/habits'
import { toast } from '../store/useToasts'
import { goalsOfChapter } from '../lib/chapterGoals'
import { chapterForDate, chapterLabel, chapterTiming } from '../lib/chapters'
import { formatLong, isISODate, todayISO, type ISODate } from '../lib/dates'
import { progressMessage } from '../lib/messages'
import { TASK_TITLE_MAX } from '../lib/planData'
import { quoteOfTheDay } from '../lib/quotes'
import { addTask, deleteTask, moveTask, moveUnfinishedToNextDay, reorderTasks, tasksForDate, toggleTask, updateTask } from '../lib/tasks'
import type { ChapterGoal, Habit, Task, YearlyGoal } from '../lib/types'
import { ui } from '../lib/ui'
import { dayMessage, greeting } from '../lib/year'
import { usePlanStore } from '../store/usePlanStore'

export function TodayPage() {
  const [now] = useState(() => new Date())
  const today = todayISO(now)
  const [params, setParams] = useSearchParams()
  const date: ISODate = isISODate(params.get('date')) ? params.get('date')! : today
  const setDate = (d: ISODate) => setParams(d === today ? {} : { date: d }, { replace: true })

  const plan = usePlanStore()
  const { update, profile, chapters, goals: yearly } = plan
  const tasks = tasksForDate(plan, date)
  const chapter = chapterForDate(chapters, date)
  const chapterGoals = chapter ? goalsOfChapter(plan, chapter.id) : []
  const done = tasks.filter((t) => t.done).length
  const unfinished = tasks.length - done
  const [editing, setEditing] = useState<Task | null>(null)

  const isToday = date === today

  const onToggleTask = (t: Task) => {
    update((d) => toggleTask(d, t.id))
    const after = tasksForDate(usePlanStore.getState(), date)
    if (!t.done && after.length > 0 && after.every((x) => x.done)) {
      celebrate('big')
      toast(after.length === 1 ? 'Done! One step closer to your goals.' : `All ${after.length} tasks done — what a day!`, '🎉')
    }
  }

  const onHabitTicked = (h: Habit) => {
    const streak = currentStreak(h, today)
    if (STREAK_MILESTONES.includes(streak)) {
      celebrate('small')
      toast(`${streak}-day streak on “${h.title}”! Keep it burning.`, '🔥')
    }
  }
  return (
    <>
      <PageHeader eyebrow={chapter ? chapterLabel(chapters, chapter) : formatLong(date)} title={isToday ? `${greeting(now)}, ${profile.name}!` : date < today ? 'Looking back' : 'Planning ahead'}>
        {isToday ? (
          <>
            <p>{dayMessage(now)}</p>
            <p className="mt-3 text-sm italic">“{quoteOfTheDay(now)}”</p>
          </>
        ) : (
          <p>{date < today ? 'A page you already wrote.' : 'Get a head start on a future page.'}</p>
        )}
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[1fr_17rem]">
        <div className="min-w-0 space-y-5">
          <DateNav date={date} onChange={setDate} />

          {tasks.length > 0 && (
            <Card className="!p-5">
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-medium">{progressMessage(done, tasks.length)}</p>
                <span className="text-sm text-stone-500 tabular-nums">{done}/{tasks.length}</span>
              </div>
              <ProgressBar value={Math.round((done / tasks.length) * 100)} label="Tasks done" size="md" className="mt-3" />
            </Card>
          )}

          <HabitsCard date={date} today={today} onTicked={onHabitTicked} />

          <AddTask key={date} chapterGoals={chapterGoals} yearly={yearly} onAdd={(title, link) => update((d) => addTask(d, date, title, link))} />

          {tasks.length === 0 ? (
            <EmptyState icon={CalendarCheck} title={isToday ? 'Nothing planned for today' : 'No tasks on this day'}>
              {progressMessage(0, 0)}
            </EmptyState>
          ) : (
            <TaskList
              tasks={tasks}
              chapterGoals={plan.chapterGoals}
              onToggle={onToggleTask}
              onEdit={setEditing}
              onDelete={(t) => update((d) => deleteTask(d, t.id))}
              onReorder={(ids) => update((d) => reorderTasks(d, date, ids))}
              onMove={(t, dir) => update((d) => moveTask(d, t.id, dir))}
            />
          )}

          {unfinished > 0 && (
            <button type="button" className={`${ui.button} ${ui.secondary}`} onClick={() => update((d) => moveUnfinishedToNextDay(d, date))}>
              <ArrowRightCircle className="size-4" aria-hidden />
              Move {unfinished} unfinished {unfinished === 1 ? 'task' : 'tasks'} to {isToday ? 'tomorrow' : 'the next day'}
            </button>
          )}
        </div>

        <aside className="space-y-5">
          <ChapterPanel chapterId={chapter?.id} chapterGoals={chapterGoals} />
        </aside>
      </div>

      <Modal open={editing !== null} onClose={() => setEditing(null)} title="Edit task">
        {editing && (
          <EditTask
            key={editing.id}
            task={editing}
            chapterGoals={chapterGoals}
            yearly={yearly}
            onSave={(title, link) => {
              update((d) => updateTask(d, editing.id, title, link))
              setEditing(null)
            }}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>
    </>
  )
}

function AddTask({ chapterGoals, yearly, onAdd }: {
  chapterGoals: ChapterGoal[]
  yearly: YearlyGoal[]
  onAdd: (title: string, link: string | null) => void
}) {
  const [title, setTitle] = useState('')
  const [link, setLink] = useState<string | null>(null)
  const ids = { title: useId(), link: useId() }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    onAdd(title, link)
    setTitle('')
    setLink(null)
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
      <label htmlFor={ids.title} className="sr-only">New task</label>
      <input id={ids.title} className={`${ui.input} sm:flex-1`} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add a task, e.g. Solve 3 LeetCode problems" maxLength={TASK_TITLE_MAX} />
      {chapterGoals.length > 0 && (
        <>
          <label htmlFor={ids.link} className="sr-only">Link to chapter goal</label>
          <ChapterGoalSelect id={ids.link} options={chapterGoals} yearly={yearly} value={link} onChange={setLink} className="sm:w-52" />
        </>
      )}
      <button type="submit" className={`${ui.button} ${ui.primary}`} disabled={!title.trim()}>
        <Plus className="size-4" aria-hidden /> Add
      </button>
    </form>
  )
}

function EditTask({ task, chapterGoals, yearly, onSave, onCancel }: {
  task: Task
  chapterGoals: ChapterGoal[]
  yearly: YearlyGoal[]
  onSave: (title: string, link: string | null) => void
  onCancel: () => void
}) {
  const [title, setTitle] = useState(task.title)
  const [link, setLink] = useState(task.chapterGoalId)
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
        <label htmlFor={ids.title} className={ui.label}>Task</label>
        <input id={ids.title} className={ui.input} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={TASK_TITLE_MAX} autoFocus />
      </div>
      {chapterGoals.length > 0 && (
        <div>
          <label htmlFor={ids.link} className={ui.label}>Chapter goal</label>
          <ChapterGoalSelect id={ids.link} options={chapterGoals} yearly={yearly} value={link} onChange={setLink} />
        </div>
      )}
      <div className="flex justify-end gap-2">
        <button type="button" className={`${ui.button} ${ui.secondary}`} onClick={onCancel}>Cancel</button>
        <button type="submit" className={`${ui.button} ${ui.primary}`} disabled={!title.trim()}>Save changes</button>
      </div>
    </form>
  )
}

/** The chapter this day belongs to, with its goals and their progress. */
function ChapterPanel({ chapterId, chapterGoals }: { chapterId?: string; chapterGoals: ChapterGoal[] }) {
  const chapters = usePlanStore((s) => s.chapters)
  const progress = useProgress()
  const chapter = chapters.find((c) => c.id === chapterId)
  const timing = chapter ? chapterTiming(chapter, todayISO()) : undefined

  if (!chapter) {
    return (
      <Card className="!p-5 text-sm text-stone-600 dark:text-stone-400">
        {chapters.length === 0 ? (
          <>
            <Link to="/chapters" className="font-medium text-accent-600 hover:underline dark:text-accent-400">Plan your chapters</Link> to link daily tasks to bigger goals.
          </>
        ) : (
          'This day is outside your chapters.'
        )}
      </Card>
    )
  }
  return (
    <Card className="!p-5">
      <p className="text-xs font-semibold tracking-wide text-stone-500 uppercase">This chapter</p>
      <Link to={`/chapters?chapter=${chapter.id}`} className="mt-1 block font-semibold hover:underline">
        {chapterLabel(chapters, chapter)}
      </Link>
      {timing?.kind === 'current' && timing.daysLeft <= 7 && (
        <Link to={`/chapters?chapter=${chapter.id}`} className="mt-2 block rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 hover:bg-amber-100 dark:bg-amber-950/60 dark:text-amber-300">
          {timing.daysLeft === 0 ? 'Last day of this chapter' : `${timing.daysLeft} ${timing.daysLeft === 1 ? 'day' : 'days'} left`} — time for a quick review ✍️
        </Link>
      )}
      {chapterGoals.length === 0 ? (
        <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">No chapter goals yet.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {chapterGoals.map((g) => (
            <li key={g.id}>
              <p className={`text-sm ${g.status === 'done' ? 'text-stone-400 line-through' : ''}`}>{g.title}</p>
              <ProgressBar value={progress.chapterGoal(g.id)} label={`${g.title} progress`} size="xs" className="mt-1" />
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
