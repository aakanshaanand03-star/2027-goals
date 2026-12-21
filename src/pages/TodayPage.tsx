import { CalendarCheck } from 'lucide-react'
import { useState } from 'react'
import { ComingSoonButton } from '../components/ComingSoonButton'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { greeting } from '../lib/year'

export function TodayPage() {
  // Read the clock once when the page opens, not on every re-render.
  const [now] = useState(() => new Date())
  const date = now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <>
      <PageHeader eyebrow={date} title={`${greeting(now)}!`}>
        Today is one page of your story. Make it a good one.
      </PageHeader>
      <EmptyState icon={CalendarCheck} title="Nothing planned for today" action={<ComingSoonButton label="Add a task" />}>
        Add a few small tasks that move your chapter goals forward.
      </EmptyState>
    </>
  )
}
