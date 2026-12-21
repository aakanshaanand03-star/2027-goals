import { z } from 'zod'
import type { RawBreakdown } from './aiPlan'

/** The JSON shape Claude must return (enforced by structured outputs). */
export const BreakdownSchema = z.object({
  chapters: z.array(
    z.object({
      chapter: z.number().int().describe('The chapter number, as given in the list'),
      goals: z.array(
        z.object({
          title: z.string().describe('A short, specific, measurable goal for this chapter'),
          firstSteps: z.array(z.string()).describe('Small first tasks, each doable in one day'),
        }),
      ),
    }),
  ),
  habits: z.array(z.string()).describe('Daily habits that support the yearly goal'),
  tip: z.string().describe('One short, encouraging sentence'),
})

// Compile-time check that the schema and the plain type stay in step.
const sameShape: (x: z.infer<typeof BreakdownSchema>) => RawBreakdown = (x) => x
void sameShape
