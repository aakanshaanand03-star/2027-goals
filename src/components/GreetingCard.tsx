import { Quote } from 'lucide-react'
import { useState } from 'react'
import { quoteOfTheDay } from '../lib/quotes'
import { dayMessage, greeting } from '../lib/year'
import { usePlanStore } from '../store/usePlanStore'

/** "Good evening, Ankita" with a short encouraging line and the quote of the day. */
export function GreetingCard() {
  const name = usePlanStore((s) => s.profile.name)
  const [now] = useState(() => new Date())

  return (
    <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-accent-600 to-violet-700 p-6 text-white shadow-lg shadow-accent-600/20">
      <p className="text-2xl font-semibold tracking-tight">
        {greeting(now)}, {name} <span aria-hidden>👋</span>
      </p>
      <p className="mt-1 text-white/85">{dayMessage(now)}</p>
      <figure className="mt-5 flex gap-3 rounded-xl bg-white/10 px-4 py-3">
        <Quote className="mt-0.5 size-4 shrink-0 text-white/60" aria-hidden />
        <blockquote className="text-sm italic">{quoteOfTheDay(now)}</blockquote>
      </figure>
    </section>
  )
}
