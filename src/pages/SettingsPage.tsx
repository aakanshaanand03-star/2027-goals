import { ShieldCheck } from 'lucide-react'
import { Card } from '../components/Card'
import { CategoryManager } from '../components/CategoryManager'
import { NameSetting } from '../components/NameSetting'
import { PageHeader } from '../components/PageHeader'
import { ThemeSwitcher } from '../components/ThemeSwitcher'

export function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" />
      <div className="space-y-6">
        <Card>
          <h2 className="mb-4 font-semibold">Profile</h2>
          <NameSetting />
        </Card>

        <Card>
          <h2 className="font-semibold">Categories</h2>
          <p className="mt-1 mb-3 text-sm text-stone-600 dark:text-stone-400">Group your goals by area of life.</p>
          <CategoryManager />
        </Card>

        <Card>
          <h2 className="font-semibold">Appearance</h2>
          <p className="mt-1 mb-4 text-sm text-stone-600 dark:text-stone-400">
            Choose light or dark, or follow your device.
          </p>
          <ThemeSwitcher id="settings" />
        </Card>

        <Card className="flex gap-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
            <ShieldCheck className="size-5" aria-hidden />
          </span>
          <div>
            <h2 className="font-semibold">Your privacy</h2>
            <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
              Your name, goals, chapters and tasks are saved only on this device. They are never sent to a server,
              and nobody else — not even the app's developer — can see or change them.
            </p>
          </div>
        </Card>
      </div>
    </>
  )
}
