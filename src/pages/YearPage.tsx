import { Target } from 'lucide-react'
import { ComingSoonButton } from '../components/ComingSoonButton'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { YearCountdown } from '../components/YearCountdown'
import { PLAN_YEAR } from '../lib/year'

export function YearPage() {
  return (
    <>
      <PageHeader eyebrow="The whole book" title={`Your ${PLAN_YEAR}`}>
        Big goals for the year. Every chapter and every day will connect back to these.
      </PageHeader>
      <div className="space-y-6">
        <YearCountdown />
        <EmptyState icon={Target} title="No yearly goals yet" action={<ComingSoonButton label="Add a yearly goal" />}>
          What do you want to be true by December 31? Start with 3 to 5 goals that really matter to you.
        </EmptyState>
      </div>
    </>
  )
}
