/**
 * Category colours. Class names are written out in full so Tailwind can find them.
 * `dot` = small solid marker, `soft` = tinted badge, `bar` = progress/stripe.
 */
export const COLORS = {
  sky: { label: 'Sky', dot: 'bg-sky-500', soft: 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300', bar: 'bg-sky-500' },
  emerald: { label: 'Green', dot: 'bg-emerald-500', soft: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300', bar: 'bg-emerald-500' },
  violet: { label: 'Violet', dot: 'bg-violet-500', soft: 'bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300', bar: 'bg-violet-500' },
  amber: { label: 'Amber', dot: 'bg-amber-500', soft: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300', bar: 'bg-amber-500' },
  rose: { label: 'Rose', dot: 'bg-rose-500', soft: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300', bar: 'bg-rose-500' },
  orange: { label: 'Orange', dot: 'bg-orange-500', soft: 'bg-orange-50 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300', bar: 'bg-orange-500' },
  teal: { label: 'Teal', dot: 'bg-teal-500', soft: 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300', bar: 'bg-teal-500' },
  pink: { label: 'Pink', dot: 'bg-pink-500', soft: 'bg-pink-50 text-pink-700 dark:bg-pink-950/60 dark:text-pink-300', bar: 'bg-pink-500' },
  indigo: { label: 'Indigo', dot: 'bg-indigo-500', soft: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300', bar: 'bg-indigo-500' },
  stone: { label: 'Grey', dot: 'bg-stone-400', soft: 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300', bar: 'bg-stone-400' },
} as const

export type ColorKey = keyof typeof COLORS

export const COLOR_KEYS = Object.keys(COLORS) as ColorKey[]

export function isColorKey(value: unknown): value is ColorKey {
  return typeof value === 'string' && value in COLORS
}
