import { AnimatePresence } from 'framer-motion'
import { Plus, Target } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AiBreakdownDialog } from '../components/AiBreakdownDialog'
import { CategoryFilter, type Filter } from '../components/CategoryFilter'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { GoalCard } from '../components/GoalCard'
import { GoalDialog } from '../components/GoalDialog'
import { GreetingCard } from '../components/GreetingCard'
import { PageHeader } from '../components/PageHeader'
import { Timeline } from '../components/Timeline'
import { YearCountdown } from '../components/YearCountdown'
import type { YearlyGoal } from '../lib/types'
import { linkedToGoal } from '../lib/planData'
import { useProgress } from '../hooks/useProgress'
import { celebrate } from '../lib/celebrate'
import { toast } from '../store/useToasts'
import { OverallProgress } from '../components/OverallProgress'
import { ui } from '../lib/ui'
import { PLAN_YEAR } from '../lib/year'
import { usePlanStore } from '../store/usePlanStore'

type Editing = { mode: 'closed' } | { mode: 'new' } | { mode: 'edit'; goal: YearlyGoal }

export function YearPage() {
  const goals = usePlanStore((s) => s.goals)
  const chapters = usePlanStore((s) => s.chapters)
  const chapterGoals = usePlanStore((s) => s.chapterGoals)
  const habits = usePlanStore((s) => s.habits)
  const progress = useProgress()
  const [alsoDeleteLinked, setAlsoDeleteLinked] = useState(false)
  const categories = usePlanStore((s) => s.categories)
  const toggleGoalDone = usePlanStore((s) => s.toggleGoalDone)
  const deleteGoal = usePlanStore((s) => s.deleteGoal)

  const [filter, setFilter] = useState<Filter>('all')
  const [editing, setEditing] = useState<Editing>({ mode: 'closed' })
  const [deleting, setDeleting] = useState<YearlyGoal | null>(null)
  const [planning, setPlanning] = useState<YearlyGoal | null>(null)

  const categoryById = new Map(categories.map((c) => [c.id, c]))
  // If the chosen filter no longer matches anything (e.g. its last goal was deleted), show all.
  const activeFilter =
    filter === 'all' || goals.some((g) => (filter === 'none' ? g.categoryId === null : g.categoryId === filter)) ? filter : 'all'
  const shown = goals.filter((g) => activeFilter === 'all' || (activeFilter === 'none' ? g.categoryId === null : g.categoryId === activeFilter))
  const achieved = goals.filter((g) => g.status === 'done').length
  const newGoalCategory = activeFilter === 'all' || activeFilter === 'none' ? undefined : activeFilter

  return (
    <>
      <PageHeader eyebrow="The whole book" title={`Your ${PLAN_YEAR}`}>
        Big goals for the year. Every chapter and every day will connect back to these.
      </PageHeader>

      <div className="space-y-6">
        <GreetingCard />
        <YearCountdown />
        {goals.length > 0 && <OverallProgress />}
        {chapters.length > 0 && (
          <Link to="/chapters" className="block rounded-2xl border border-stone-200/80 bg-white p-5 pt-7 shadow-sm transition hover:shadow-md dark:border-stone-800 dark:bg-stone-900" aria-label="Open chapters">
            <Timeline chapters={chapters} />
          </Link>
        )}

        <section aria-labelledby="goals-heading" className="space-y-4 pt-2">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 id="goals-heading" className="text-xl font-semibold tracking-tight">Yearly goals</h2>
              {goals.length > 0 && (
                <p className="text-sm text-stone-600 dark:text-stone-400">
                  {achieved} of {goals.length} achieved
                  {achieved > 0 && achieved === goals.length ? ' — amazing! 🎉' : ''}
                </p>
              )}
            </div>
            {goals.length > 0 && (
              <button type="button" className={`${ui.button} ${ui.primary}`} onClick={() => setEditing({ mode: 'new' })}>
                <Plus className="size-4" aria-hidden /> Add goal
              </button>
            )}
          </div>

          {goals.length === 0 ? (
            <EmptyState
              icon={Target}
              title="No yearly goals yet"
              action={
                <button type="button" className={`${ui.button} ${ui.primary}`} onClick={() => setEditing({ mode: 'new' })}>
                  <Plus className="size-4" aria-hidden /> Add your first goal
                </button>
              }
            >
              What do you want to be true by December 31? Start with 3 to 5 goals that really matter to you.
            </EmptyState>
          ) : (
            <>
              <CategoryFilter categories={categories} goals={goals} value={activeFilter} onChange={setFilter} />
              <div className="space-y-3">
                <AnimatePresence initial={false} mode="popLayout">
                  {shown.map((goal) => (
                    <GoalCard
                      key={goal.id}
                      goal={goal}
                      category={goal.categoryId ? categoryById.get(goal.categoryId) : undefined}
                      progress={progress.yearlyGoal(goal.id)}
                      chapterGoalCount={chapterGoals.filter((g) => g.yearlyGoalId === goal.id).length}
                      onToggle={() => {
                        toggleGoalDone(goal.id)
                        if (goal.status !== 'done') {
                          celebrate('big')
                          toast(`Goal achieved: ${goal.title}`, '🏆')
                        }
                      }}
                      onEdit={() => setEditing({ mode: 'edit', goal })}
                      onPlanWithAi={() => setPlanning(goal)}
                      onDelete={() => {
                        setAlsoDeleteLinked(false)
                        setDeleting(goal)
                      }}
                    />
                  ))}
                </AnimatePresence>
              </div>
              {goals.length > 7 && (
                <p className="text-center text-sm text-stone-500">
                  Tip: fewer goals often means more progress. Focus on the ones that matter most.
                </p>
              )}
            </>
          )}
        </section>
      </div>

      <GoalDialog
        open={editing.mode !== 'closed'}
        goal={editing.mode === 'edit' ? editing.goal : undefined}
        defaultCategoryId={newGoalCategory}
        onClose={() => setEditing({ mode: 'closed' })}
      />

      <AiBreakdownDialog goal={planning} onClose={() => setPlanning(null)} />

      <ConfirmDialog
        open={deleting !== null}
        title="Delete this goal?"
        confirmLabel="Delete goal"
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) deleteGoal(deleting.id, alsoDeleteLinked)
          setDeleting(null)
        }}
      >
        <p>“{deleting?.title}” will be removed. This can’t be undone.</p>
        {deleting && <LinkedChoice counts={linkedToGoal({ chapterGoals, habits }, deleting.id)} checked={alsoDeleteLinked} onChange={setAlsoDeleteLinked} />}
      </ConfirmDialog>
    </>
  )
}

function LinkedChoice({ counts, checked, onChange }: {
  counts: { chapterGoals: number; habits: number }
  checked: boolean
  onChange: (v: boolean) => void
}) {
  const parts = [
    counts.chapterGoals > 0 && `${counts.chapterGoals} chapter ${counts.chapterGoals === 1 ? 'goal' : 'goals'}`,
    counts.habits > 0 && `${counts.habits} ${counts.habits === 1 ? 'habit' : 'habits'}`,
  ].filter(Boolean)
  if (parts.length === 0) return null
  return (
    <div className="mt-4 rounded-xl bg-stone-50 p-3 dark:bg-stone-800/50">
      <p>It is linked to {parts.join(' and ')}.</p>
      <label className="mt-2 flex items-center gap-2 font-medium text-stone-800 dark:text-stone-200">
        <input type="checkbox" className="size-4 accent-rose-600" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        Delete them too
      </label>
      <p className="mt-1 text-xs">{checked ? 'They will be deleted.' : 'They will be kept, without a yearly goal.'}</p>
    </div>
  )
}
