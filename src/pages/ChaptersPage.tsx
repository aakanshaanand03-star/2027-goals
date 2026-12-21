import { motion } from 'framer-motion'
import { BookOpen } from 'lucide-react'
import { ComingSoonButton } from '../components/ComingSoonButton'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { PLAN_YEAR } from '../lib/year'

const PREVIEW = ['Jan – Mar', 'Apr – Jun', 'Jul – Sep', 'Oct – Dec']

export function ChaptersPage() {
  return (
    <>
      <PageHeader eyebrow="Your year, in parts" title="Chapters">
        Split {PLAN_YEAR} into chapters of 2–3 months, each with its own short-term goals. You choose the dates.
      </PageHeader>

      {/* A faded preview of what a 4-chapter year looks like */}
      <div className="mb-6 grid grid-cols-4 gap-1.5" aria-hidden>
        {PREVIEW.map((months, i) => (
          <motion.div
            key={months}
            initial={{ opacity: 0, scaleX: 0.6 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ delay: 0.05 * i, duration: 0.3 }}
            className="origin-left rounded-lg bg-accent-100/70 px-2 py-2 text-center dark:bg-accent-950/70"
          >
            <p className="text-xs font-semibold text-accent-700 dark:text-accent-300">Chapter {i + 1}</p>
            <p className="text-[11px] text-accent-600/80 dark:text-accent-400/80">{months}</p>
          </motion.div>
        ))}
      </div>

      <EmptyState icon={BookOpen} title="No chapters yet" action={<ComingSoonButton label="Plan my chapters" />}>
        Pick a template — 4 chapters of 3 months or 6 chapters of 2 months — or set your own dates.
      </EmptyState>
    </>
  )
}
