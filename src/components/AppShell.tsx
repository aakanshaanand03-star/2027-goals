import { AnimatePresence, motion } from 'framer-motion'
import { NavLink, useLocation, useOutlet } from 'react-router-dom'
import { Logo } from './Logo'
import { NAV_ITEMS } from './nav'
import { ThemeSwitcher } from './ThemeSwitcher'
import { Toaster } from './Toaster'

/**
 * Page frame: a side bar on wide screens, a bottom tab bar on phones,
 * and a soft slide/fade when moving between pages.
 */
export function AppShell() {
  const location = useLocation()
  const outlet = useOutlet()

  return (
    <div className="min-h-dvh md:flex">
      {/* Side bar — tablets and desktops */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-stone-200/80 bg-white/60 px-4 py-6 backdrop-blur md:flex dark:border-stone-800 dark:bg-stone-900/40">
        <div className="px-2">
          <Logo />
        </div>
        <nav aria-label="Main" className="mt-8 flex flex-col gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className="relative">
              {({ isActive }) => (
                <span
                  className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-accent-700 dark:text-accent-300'
                      : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800/60 dark:hover:text-stone-100'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active"
                      className="absolute inset-0 rounded-xl bg-accent-50 dark:bg-accent-950/70"
                      transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                    />
                  )}
                  <Icon className="relative size-5" aria-hidden />
                  <span className="relative">{label}</span>
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto px-2">
          <ThemeSwitcher compact id="sidebar" />
          <p className="mt-4 text-xs leading-relaxed text-stone-500">
            Your plan is saved only on this device.
          </p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar — phones */}
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-200/80 bg-stone-50/80 px-5 py-3 backdrop-blur md:hidden dark:border-stone-800 dark:bg-stone-950/80">
          <Logo />
        </header>

        <main className="mx-auto w-full max-w-4xl flex-1 px-5 pt-8 pb-28 sm:px-8 md:pt-12 md:pb-12">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              {outlet}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <Toaster />

      {/* Bottom tab bar — phones */}
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-10 border-t border-stone-200/80 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden dark:border-stone-800 dark:bg-stone-900/90"
      >
        <ul className="grid grid-cols-4">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-1 py-2.5 text-xs font-medium transition-colors ${
                    isActive ? 'text-accent-600 dark:text-accent-400' : 'text-stone-500 dark:text-stone-400'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <motion.span animate={{ y: isActive ? -2 : 0, scale: isActive ? 1.1 : 1 }} transition={{ type: 'spring', stiffness: 500, damping: 30 }}>
                      <Icon className="size-5" aria-hidden />
                    </motion.span>
                    {label}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
