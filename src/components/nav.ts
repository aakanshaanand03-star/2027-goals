import { BookOpen, CalendarDays, Settings, Target, type LucideIcon } from 'lucide-react'

export type NavItem = { to: string; label: string; icon: LucideIcon }

/** The app's main sections, in the order they appear in the side bar and bottom tab bar. */
export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Year', icon: Target },
  { to: '/chapters', label: 'Chapters', icon: BookOpen },
  { to: '/today', label: 'Today', icon: CalendarDays },
  { to: '/settings', label: 'Settings', icon: Settings },
]
