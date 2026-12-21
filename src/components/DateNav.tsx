import { ChevronLeft, ChevronRight } from 'lucide-react'
import { addDaysISO, formatLong, isISODate, todayISO, type ISODate } from '../lib/dates'
import { ui } from '../lib/ui'

/** ‹ Monday, 4 January › with a "Today" shortcut and a date picker. */
export function DateNav({ date, onChange }: { date: ISODate; onChange: (d: ISODate) => void }) {
  const today = todayISO()
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" className={ui.ghostIcon} onClick={() => onChange(addDaysISO(date, -1))} aria-label="Previous day">
        <ChevronLeft className="size-5" aria-hidden />
      </button>
      <p className="min-w-44 text-center font-medium" aria-live="polite">{formatLong(date)}</p>
      <button type="button" className={ui.ghostIcon} onClick={() => onChange(addDaysISO(date, 1))} aria-label="Next day">
        <ChevronRight className="size-5" aria-hidden />
      </button>
      {date !== today && (
        <button type="button" className={`${ui.button} ${ui.secondary} py-1.5`} onClick={() => onChange(today)}>
          Today
        </button>
      )}
      <label className="sr-only" htmlFor="pick-date">Pick a date</label>
      <input
        id="pick-date"
        type="date"
        className={`${ui.input} ml-auto w-auto py-1.5 text-sm`}
        value={date}
        onChange={(e) => isISODate(e.target.value) && onChange(e.target.value)}
      />
    </div>
  )
}
