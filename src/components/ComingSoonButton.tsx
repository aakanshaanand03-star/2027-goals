import { Plus } from 'lucide-react'

/** A primary button for a feature that is planned but not built yet. */
export function ComingSoonButton({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        disabled
        className="inline-flex items-center gap-1.5 rounded-xl bg-accent-600 px-4 py-2 text-sm font-medium text-white opacity-50"
      >
        <Plus className="size-4" aria-hidden />
        {label}
      </button>
      <span className="text-xs text-stone-500">Coming in the next update</span>
    </div>
  )
}
