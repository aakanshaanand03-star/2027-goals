import { motion } from 'framer-motion'
import { chapterNumber, yearPercent } from '../lib/chapters'
import { formatRange, lengthInDays, todayISO, yearEnd, yearStart } from '../lib/dates'
import type { Chapter } from '../lib/types'
import { PLAN_YEAR } from '../lib/year'

const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']
const SHADES = ['bg-accent-500', 'bg-accent-400', 'bg-violet-500', 'bg-violet-400', 'bg-sky-500', 'bg-sky-400']

/** The year as a bar split into chapters, with a "you are here" marker. */
export function Timeline({ chapters, selectedId, onSelect }: {
  chapters: Chapter[]
  selectedId?: string
  onSelect?: (id: string) => void
}) {
  const today = todayISO()
  const inYear = today >= yearStart(PLAN_YEAR) && today <= yearEnd(PLAN_YEAR)
  const totalDays = lengthInDays(yearStart(PLAN_YEAR), yearEnd(PLAN_YEAR))

  return (
    <div>
      <div className="relative">
        <div className="flex h-12 gap-1 overflow-hidden rounded-xl">
          {chapters.map((c, i) => {
            const width = (lengthInDays(c.startDate, c.endDate) / totalDays) * 100
            const selected = c.id === selectedId
            const n = chapterNumber(chapters, c.id)
            return (
              <motion.div
                key={c.id}
                layout
                role={onSelect ? 'button' : undefined}
                tabIndex={onSelect ? 0 : undefined}
                onClick={() => onSelect?.(c.id)}
                onKeyDown={(e) => {
                  if (onSelect && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault()
                    onSelect(c.id)
                  }
                }}
                aria-pressed={onSelect ? selected : undefined}
                aria-label={`Chapter ${n}${c.title ? `, ${c.title}` : ''}, ${formatRange(c.startDate, c.endDate)}`}
                title={`Chapter ${n}${c.title ? ` · ${c.title}` : ''} (${formatRange(c.startDate, c.endDate)})`}
                style={{ width: `${width}%` }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className={`relative flex min-w-0 items-center overflow-hidden px-2 text-white transition ${SHADES[i % SHADES.length]} ${
                  onSelect ? 'cursor-pointer' : ''
                } ${selected ? 'ring-2 ring-white ring-inset brightness-110' : onSelect ? 'opacity-70 hover:opacity-100' : ''}`}
              >
                <span className="block truncate text-xs font-semibold">{n}{c.title ? ` · ${c.title}` : ''}</span>
              </motion.div>
            )
          })}
        </div>
        {inYear && (
          <div
            className="pointer-events-none absolute -top-1.5 -bottom-1.5 w-0.5 rounded-full bg-stone-900 dark:bg-white"
            style={{ left: `${yearPercent(today, PLAN_YEAR)}%` }}
          >
            <span className="absolute -top-5 left-1/2 -translate-x-1/2 rounded bg-stone-900 px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap text-white dark:bg-white dark:text-stone-900">
              Today
            </span>
          </div>
        )}
      </div>
      <div className="mt-1.5 grid grid-cols-12 text-center text-[11px] text-stone-400" aria-hidden>
        {MONTHS.map((m, i) => (
          <span key={i}>{m}</span>
        ))}
      </div>
    </div>
  )
}
