import { motion } from 'framer-motion'
import { KeyRound, Loader2, RotateCcw, Sparkles } from 'lucide-react'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  applySuggestions,
  buildBreakdownPrompt,
  cleanSuggestions,
  countSelected,
  EXTRA_CONTEXT_MAX,
  openChapters,
  recordUsage,
  usageBlock,
  type Suggestions,
} from '../lib/aiPlan'
import { chapterLabel, sortChapters } from '../lib/chapters'
import { todayISO } from '../lib/dates'
import type { YearlyGoal } from '../lib/types'
import { ui } from '../lib/ui'
import { useAiKey } from '../store/useAiKey'
import { usePlanStore } from '../store/usePlanStore'
import { toast } from '../store/useToasts'
import { Modal } from './Modal'

type Step = { kind: 'ask' } | { kind: 'loading' } | { kind: 'review'; suggestions: Suggestions } | { kind: 'error'; message: string }

/**
 * "Plan with AI" for one yearly goal: show exactly what will be sent, ask Claude,
 * then let the user pick and edit suggestions. Nothing is saved until "Add".
 */
export function AiBreakdownDialog({ goal, onClose }: { goal: YearlyGoal | null; onClose: () => void }) {
  // Count each opening, so the dialog always starts fresh — even if it is reopened
  // while its closing animation is still playing.
  const [openings, setOpenings] = useState(0)
  const [lastGoal, setLastGoal] = useState(goal)
  if (goal !== lastGoal) {
    setLastGoal(goal)
    if (goal) setOpenings((n) => n + 1)
  }

  return (
    <Modal open={goal !== null} onClose={onClose} title="Plan with AI">
      {goal && <Breakdown key={`${goal.id}-${openings}`} goal={goal} onClose={onClose} />}
    </Modal>
  )
}

function Breakdown({ goal, onClose }: { goal: YearlyGoal; onClose: () => void }) {
  const apiKey = useAiKey((s) => s.apiKey)
  const chapters = usePlanStore((s) => s.chapters)
  const categories = usePlanStore((s) => s.categories)
  const update = usePlanStore((s) => s.update)
  const [today] = useState(() => todayISO())
  const [extra, setExtra] = useState('')
  const [step, setStep] = useState<Step>({ kind: 'ask' })
  const [blocked, setBlocked] = useState<string | null>(null)
  const abort = useRef<AbortController | null>(null)
  const extraId = useId()

  // Stop a running request if the dialog closes.
  useEffect(() => () => abort.current?.abort(), [])

  if (!apiKey) {
    return (
      <Notice icon={<KeyRound className="size-5" aria-hidden />} title="AI is not set up yet">
        To use AI, add your own Anthropic API key in{' '}
        <Link to="/settings#ai" onClick={onClose} className="font-medium text-accent-600 underline">Settings → AI</Link>. The key stays on
        this device.
      </Notice>
    )
  }
  if (openChapters(chapters, today).length === 0) {
    return (
      <Notice icon={<Sparkles className="size-5" aria-hidden />} title="Set up your chapters first">
        AI plans your goal chapter by chapter.{' '}
        <Link to="/chapters" onClick={onClose} className="font-medium text-accent-600 underline">Split your year into chapters</Link>, then come back.
      </Notice>
    )
  }

  const category = categories.find((c) => c.id === goal.categoryId)
  const prompt = buildBreakdownPrompt(goal, category, chapters, today, extra)

  const send = async () => {
    const reason = usageBlock(today)
    if (reason) {
      setBlocked(reason)
      return
    }
    setBlocked(null)
    recordUsage(today)
    const controller = new AbortController()
    abort.current = controller
    setStep({ kind: 'loading' })
    let ai: typeof import('../lib/aiClient')
    try {
      ai = await import('../lib/aiClient')
    } catch {
      setStep({ kind: 'error', message: 'Could not load the AI part of the app. Check your connection.' })
      return
    }
    try {
      const raw = await ai.requestBreakdown(apiKey, prompt, controller.signal)
      const suggestions = cleanSuggestions(raw, usePlanStore.getState().chapters, today)
      if (suggestions.goals.length === 0 && suggestions.habits.length === 0) {
        setStep({ kind: 'error', message: 'Claude did not suggest anything this time. Try adding a little more detail.' })
      } else {
        setStep({ kind: 'review', suggestions })
      }
    } catch (err) {
      if (controller.signal.aborted) setStep({ kind: 'ask' })
      else setStep({ kind: 'error', message: ai.friendlyError(err) })
    }
  }

  if (step.kind === 'loading') {
    return (
      <div className="flex flex-col items-center py-8 text-center" role="status">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}>
          <Loader2 className="size-8 text-accent-600" aria-hidden />
        </motion.div>
        <p className="mt-4 font-medium">Claude is planning your goal…</p>
        <p className="mt-1 text-sm text-stone-500">This usually takes 10 to 60 seconds.</p>
        <button type="button" className={`${ui.button} ${ui.secondary} mt-6`} onClick={() => abort.current?.abort()}>
          Cancel
        </button>
      </div>
    )
  }

  if (step.kind === 'review') {
    return (
      <Review
        suggestions={step.suggestions}
        onChange={(suggestions) => setStep({ kind: 'review', suggestions })}
        onRetry={() => setStep({ kind: 'ask' })}
        onAdd={() => {
          const s = step.suggestions
          update((plan) => applySuggestions(plan, goal.id, s, today))
          toast(`Added ${countSelected(s)} items to your plan`, '✨')
          onClose()
        }}
      />
    )
  }

  return (
    <div className="space-y-4 text-sm">
      <p className="text-stone-600 dark:text-stone-400">
        Claude will suggest chapter goals, first steps and daily habits for <strong className="text-stone-800 dark:text-stone-200">“{goal.title}”</strong>.
        You choose what to keep — nothing is added until you say so.
      </p>

      <div>
        <label htmlFor={extraId} className={ui.label}>Anything Claude should know? <span className="font-normal text-stone-500">(optional)</span></label>
        <textarea
          id={extraId}
          rows={2}
          maxLength={EXTRA_CONTEXT_MAX}
          className={`${ui.input} resize-none`}
          placeholder="e.g. I can practise 30 minutes on weekdays. I'm a complete beginner."
          value={extra}
          onChange={(e) => setExtra(e.target.value)}
        />
        <p className={ui.hint}>Don't include private details like passwords or phone numbers.</p>
      </div>

      <details className="rounded-xl border border-stone-200 p-3 dark:border-stone-700">
        <summary className="cursor-pointer font-medium">See exactly what will be sent</summary>
        <pre className="mt-3 max-h-56 overflow-auto rounded-lg bg-stone-50 p-3 text-xs whitespace-pre-wrap text-stone-700 dark:bg-stone-800/60 dark:text-stone-300">
          {prompt.user}
        </pre>
        <p className="mt-2 text-xs text-stone-500">
          Plus fixed instructions on how to plan. Your name, other goals, tasks and habits are not sent.
        </p>
      </details>

      {step.kind === 'error' && (
        <p role="alert" className="rounded-xl bg-rose-50 p-3 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">{step.message}</p>
      )}
      {blocked && <p role="alert" className="rounded-xl bg-amber-50 p-3 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200">{blocked}</p>}

      <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-stone-500">Sent to Anthropic with your API key · usually a few cents</p>
        <button type="button" className={`${ui.button} ${ui.primary}`} onClick={send}>
          <Sparkles className="size-4" aria-hidden /> {step.kind === 'error' ? 'Try again' : 'Ask Claude'}
        </button>
      </div>
    </div>
  )
}

function Review({ suggestions, onChange, onRetry, onAdd }: {
  suggestions: Suggestions
  onChange: (s: Suggestions) => void
  onRetry: () => void
  onAdd: () => void
}) {
  const chapters = sortChapters(usePlanStore((s) => s.chapters))
  const selected = countSelected(suggestions)

  const setGoal = (id: string, patch: Partial<Suggestions['goals'][number]>) =>
    onChange({ ...suggestions, goals: suggestions.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)) })
  const setStepItem = (goalId: string, stepId: string, patch: { title?: string; selected?: boolean }) =>
    onChange({
      ...suggestions,
      goals: suggestions.goals.map((g) => (g.id === goalId ? { ...g, steps: g.steps.map((t) => (t.id === stepId ? { ...t, ...patch } : t)) } : g)),
    })
  const setHabit = (id: string, patch: { title?: string; selected?: boolean }) =>
    onChange({ ...suggestions, habits: suggestions.habits.map((h) => (h.id === id ? { ...h, ...patch } : h)) })

  return (
    <div className="space-y-5 text-sm">
      <p className="text-stone-600 dark:text-stone-400">Untick anything you don't want, and edit the words to make them yours.</p>

      {chapters.map((chapter) => {
        const goals = suggestions.goals.filter((g) => g.chapterId === chapter.id)
        if (goals.length === 0) return null
        return (
          <section key={chapter.id} aria-label={chapterLabel(chapters, chapter)}>
            <h3 className="mb-2 text-xs font-semibold tracking-wide text-accent-700 uppercase dark:text-accent-300">{chapterLabel(chapters, chapter)}</h3>
            <ul className="space-y-3">
              {goals.map((g) => (
                <li key={g.id} className="rounded-xl border border-stone-200 p-3 dark:border-stone-700">
                  <Item label="Chapter goal" title={g.title} selected={g.selected} strong onChange={(patch) => setGoal(g.id, patch)} />
                  {g.steps.length > 0 && (
                    <ul className={`mt-2 space-y-1.5 border-l-2 border-stone-100 pl-3 dark:border-stone-800 ${g.selected ? '' : 'opacity-40'}`}>
                      {g.steps.map((t) => (
                        <li key={t.id}>
                          <Item label="First step" title={t.title} selected={t.selected && g.selected} disabled={!g.selected} onChange={(patch) => setStepItem(g.id, t.id, patch)} />
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )
      })}

      {suggestions.habits.length > 0 && (
        <section aria-label="Daily habits">
          <h3 className="mb-2 text-xs font-semibold tracking-wide text-accent-700 uppercase dark:text-accent-300">Daily habits</h3>
          <ul className="space-y-1.5">
            {suggestions.habits.map((h) => (
              <li key={h.id}>
                <Item label="Habit" title={h.title} selected={h.selected} onChange={(patch) => setHabit(h.id, patch)} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {suggestions.tip && <p className="rounded-xl bg-accent-50 p-3 text-accent-900 dark:bg-accent-950/40 dark:text-accent-200">💡 {suggestions.tip}</p>}

      <p className="text-xs text-stone-500">First steps go on each chapter's first day (or today, for the current chapter). Suggestions are a starting point — you know your life best.</p>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" className={`${ui.button} ${ui.secondary}`} onClick={onRetry}>
          <RotateCcw className="size-4" aria-hidden /> Start again
        </button>
        <button type="button" className={`${ui.button} ${ui.primary}`} onClick={onAdd} disabled={selected === 0}>
          Add {selected} {selected === 1 ? 'item' : 'items'}
        </button>
      </div>
    </div>
  )
}

function Item({ label, title, selected, strong, disabled, onChange }: {
  label: string
  title: string
  selected: boolean
  strong?: boolean
  disabled?: boolean
  onChange: (patch: { title?: string; selected?: boolean }) => void
}) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="checkbox"
        className="size-4 shrink-0 accent-accent-600"
        checked={selected}
        disabled={disabled}
        onChange={(e) => onChange({ selected: e.target.checked })}
        aria-label={`Keep ${label.toLowerCase()}: ${title}`}
      />
      <input
        type="text"
        value={title}
        disabled={disabled}
        onChange={(e) => onChange({ title: e.target.value })}
        aria-label={`${label} text`}
        className={`min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 py-1 transition hover:border-stone-200 focus:border-accent-400 focus:outline-none dark:hover:border-stone-700 ${strong ? 'font-medium' : ''} ${selected ? '' : 'text-stone-400 line-through'}`}
      />
    </div>
  )
}

function Notice({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="flex gap-4 text-sm">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-50 text-accent-600 dark:bg-accent-950/60 dark:text-accent-300">{icon}</span>
      <div>
        <p className="font-medium">{title}</p>
        <p className="mt-1 text-stone-600 dark:text-stone-400">{children}</p>
      </div>
    </div>
  )
}
