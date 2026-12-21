import { Check } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { NAME_MAX } from '../lib/planData'
import { ui } from '../lib/ui'
import { usePlanStore } from '../store/usePlanStore'

export function NameSetting() {
  const saved = usePlanStore((s) => s.profile.name)
  const setName = usePlanStore((s) => s.setName)
  const [name, setNameInput] = useState(saved)
  const [justSaved, setJustSaved] = useState(false)
  const changed = name.trim() !== saved && name.trim() !== ''

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!changed) return
    setName(name)
    setNameInput(name.trim())
    setJustSaved(true)
    setTimeout(() => setJustSaved(false), 2000)
  }

  return (
    <form onSubmit={submit}>
      <label htmlFor="settings-name" className={ui.label}>Your name</label>
      <div className="flex gap-2">
        <input
          id="settings-name"
          className={`${ui.input} max-w-xs`}
          value={name}
          onChange={(e) => setNameInput(e.target.value)}
          maxLength={NAME_MAX}
          autoComplete="given-name"
        />
        <button type="submit" className={`${ui.button} ${ui.primary}`} disabled={!changed}>
          Save
        </button>
      </div>
      <p className={`${ui.hint} flex items-center gap-1`} aria-live="polite">
        {justSaved ? (
          <>
            <Check className="size-3.5 text-emerald-600" aria-hidden /> Saved
          </>
        ) : (
          'Used to greet you when you open the app.'
        )}
      </p>
    </form>
  )
}
