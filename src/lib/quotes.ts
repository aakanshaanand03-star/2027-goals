/**
 * Short motivational lines, one shown per day. Written for this app, so none are
 * wrongly credited to a famous person.
 */
export const QUOTES: string[] = [
  'Small steps every day add up to big changes in a year.',
  'You don’t have to be perfect. You just have to keep going.',
  'A goal without a plan is only a wish. Today, make a plan.',
  'Progress, not perfection.',
  'The best time to start was yesterday. The next best time is now.',
  'Discipline is choosing what you want most over what you want right now.',
  'Every chapter starts with a single page. Write a good one today.',
  'Done is better than perfect.',
  'Be proud of how far you’ve come, and excited about where you’re going.',
  'Your future self is watching. Make them proud.',
  'Consistency beats intensity.',
  'One focused hour can change your whole day.',
  'Don’t count the days. Make the days count.',
  'Hard days build strong people.',
  'Dream big, start small, act now.',
  'Motivation gets you started. Habit keeps you going.',
  'Your only competition is who you were yesterday.',
  'Little by little, a little becomes a lot.',
  'Believe you can, then plan how you will.',
  'Rest if you must, but don’t quit.',
  'What you do today shapes the story of your year.',
  'Start where you are. Use what you have. Do what you can.',
  'Focus on the step in front of you, not the whole staircase.',
  'Success is the sum of small efforts, repeated day in and day out.',
  'Make today so good that yesterday gets jealous.',
  'You are one decision away from a different year.',
  'Clarity comes from action, not thought alone.',
  'Celebrate small wins. They lead to big ones.',
  'Courage is doing it even when you’re not sure you’re ready.',
  'The page is blank. You hold the pen.',
  'Keep showing up. That’s where the magic happens.',
]

/** The quote for a given date. The same all day, and it changes at midnight. */
export function quoteOfTheDay(date: Date = new Date()): string {
  const start = Date.UTC(date.getFullYear(), 0, 0)
  const day = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - start) / 86_400_000)
  return QUOTES[(day + date.getFullYear()) % QUOTES.length]
}
