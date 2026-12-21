/** Friendly, never-guilty line about today's progress. */
export function progressMessage(done: number, total: number): string {
  if (total === 0) return 'Add a few small tasks that move your goals forward.'
  if (done === total) return 'Everything done — what a day! 🎉'
  if (done === 0) return total === 1 ? 'One task today. You’ve got this.' : `${total} tasks today. Start with the easiest one.`
  const left = total - done
  if (done / total >= 0.5) return `${done} of ${total} done — nice momentum! Just ${left} to go.`
  return `${done} of ${total} done — a great start. Keep going!`
}
