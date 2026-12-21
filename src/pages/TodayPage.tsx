import { CalendarCheck } from 'lucide-react'
import { useState } from 'react'
import { ComingSoonButton } from '../components/ComingSoonButton'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { quoteOfTheDay } from '../lib/quotes'
import { dayMessage, greeting } from '../lib/year'
import { usePlanStore } from '../store/usePlanStore'

export function TodayPage() {
  // Read the clock once when the page opens, not on every re-render.
  const [now] = useState(() => new Date())
  const name = usePlanStore((s) => s.profile.name)
  const date = now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <>
      <PageHeader eyebrow={date} title={`${greeting(now)}, ${name}!`}>
        <p>{dayMessage(now)}</p>
        <p className="mt-3 text-sm italic">“{quoteOfTheDay(now)}”</p>
      </PageHeader>
      <EmptyState icon={CalendarCheck} title="Nothing planned for today" action={<ComingSoonButton label="Add a task" />}>
        Add a few small tasks that move your chapter goals forward.
      </EmptyState>
    </>
  )
}
