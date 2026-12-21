/** Shared class names, so buttons and inputs look the same everywhere. */
export const ui = {
  button:
    'inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium transition active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50',
  primary: 'bg-accent-600 text-white shadow-sm shadow-accent-600/25 hover:bg-accent-700',
  secondary:
    'border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800',
  danger: 'bg-rose-600 text-white hover:bg-rose-700',
  ghostIcon:
    'grid size-9 place-items-center rounded-lg text-stone-500 transition hover:bg-stone-100 hover:text-stone-800 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100',
  input:
    'w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-[15px] placeholder:text-stone-400 transition focus:border-accent-400 focus:ring-4 focus:ring-accent-500/15 focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:placeholder:text-stone-500',
  label: 'mb-1.5 block text-sm font-medium text-stone-700 dark:text-stone-300',
  hint: 'mt-1 text-xs text-stone-500',
}
