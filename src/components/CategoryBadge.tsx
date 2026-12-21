import { COLORS } from '../lib/colors'
import type { Category } from '../lib/types'

export function CategoryBadge({ category }: { category: Category | undefined }) {
  if (!category) {
    return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${COLORS.stone.soft}`}>No category</span>
  }
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${COLORS[category.color].soft}`}>
      <span className={`size-1.5 rounded-full ${COLORS[category.color].dot}`} aria-hidden />
      {category.name}
    </span>
  )
}
