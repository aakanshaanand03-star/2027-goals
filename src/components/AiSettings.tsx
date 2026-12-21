import { CheckCircle2, KeyRound, Loader2, Trash2 } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { ui } from '../lib/ui'
import { looksLikeApiKey, maskKey, useAiKey } from '../store/useAiKey'
import { toast } from '../store/useToasts'

type Check = { state: 'idle' } | { state: 'checking' } | { state: 'ok' } | { state: 'error'; message: string }

/** Settings → AI: add, check or remove the user's own Anthropic API key. */
export function AiSettings() {
  const { apiKey, remembered, setKey, clearKey } = useAiKey()
  const [draft, setDraft] = useState('')
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState('')
  const [check, setCheck] = useState<Check>({ state: 'idle' })
  const inputId = useId()

  const save = (e: FormEvent) => {
    e.preventDefault()
    const value = draft.trim()
    if (!looksLikeApiKey(value)) {
      setError('That does not look like an Anthropic API key. It should start with "sk-ant-".')
      return
    }
    setKey(value, remember)
    setDraft('')
    setError('')
    setCheck({ state: 'idle' })
    toast('API key saved on this device', '🔑')
  }

  const runCheck = async () => {
    if (!apiKey) return
    setCheck({ state: 'checking' })
    try {
      const ai = await import('../lib/aiClient')
      try {
        await ai.checkKey(apiKey)
        setCheck({ state: 'ok' })
      } catch (err) {
        setCheck({ state: 'error', message: ai.friendlyError(err) })
      }
    } catch {
      setCheck({ state: 'error', message: 'Could not load the AI part of the app. Check your connection.' })
    }
  }

  return (
    <div className="space-y-4 text-sm">
      <p className="text-stone-600 dark:text-stone-400">
        “Plan with AI” breaks a yearly goal into chapter goals, first steps and habits. It uses <strong>your own</strong>{' '}
        Anthropic API key, so you control the cost. The key stays in this browser and is sent only to Anthropic.
      </p>

      {apiKey ? (
        <div className="space-y-3 rounded-xl bg-stone-50 p-4 dark:bg-stone-800/50">
          <p className="flex items-center gap-2 font-medium">
            <KeyRound className="size-4 text-accent-600" aria-hidden />
            Key <code className="rounded bg-white px-1.5 py-0.5 text-xs dark:bg-stone-900">{maskKey(apiKey)}</code>
            <span className="font-normal text-stone-500">· {remembered ? 'remembered on this device' : 'until you close the browser'}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={`${ui.button} ${ui.secondary}`} onClick={runCheck} disabled={check.state === 'checking'}>
              {check.state === 'checking' && <Loader2 className="size-4 animate-spin" aria-hidden />} Check key
            </button>
            <button
              type="button"
              className={`${ui.button} ${ui.secondary} hover:!text-rose-600`}
              onClick={() => {
                clearKey()
                setCheck({ state: 'idle' })
                toast('API key removed', '🗑️')
              }}
            >
              <Trash2 className="size-4" aria-hidden /> Remove key
            </button>
          </div>
          <p role="status" className="min-h-5">
            {check.state === 'ok' && (
              <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="size-4" aria-hidden /> The key works.
              </span>
            )}
            {check.state === 'error' && <span className="text-rose-600 dark:text-rose-400">{check.message}</span>}
          </p>
        </div>
      ) : (
        <form onSubmit={save} className="space-y-3" noValidate>
          <div>
            <label htmlFor={inputId} className={ui.label}>Anthropic API key</label>
            <input
              id={inputId}
              type="password"
              autoComplete="off"
              spellCheck={false}
              className={ui.input}
              placeholder="sk-ant-…"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              aria-invalid={error ? true : undefined}
              aria-describedby={`${inputId}-hint`}
            />
            <p id={`${inputId}-hint`} className={error ? 'mt-1 text-xs text-rose-600' : ui.hint}>
              {error || 'Create one in the Claude Console (platform.claude.com) under API keys.'}
            </p>
          </div>
          <label className="flex items-center gap-2">
            <input type="checkbox" className="size-4 accent-accent-600" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            Remember on this device
          </label>
          <button type="submit" className={`${ui.button} ${ui.primary}`} disabled={!draft.trim()}>
            Save key
          </button>
        </form>
      )}

      <ul className="list-disc space-y-1 pl-5 text-xs text-stone-500">
        <li>Set a monthly spend limit for your key in the Claude Console, so costs can never surprise you.</li>
        <li>One breakdown usually costs a few cents. The app allows at most 15 a day.</li>
        <li>Only use “Remember on this device” on a computer that only you use.</li>
      </ul>
    </div>
  )
}
