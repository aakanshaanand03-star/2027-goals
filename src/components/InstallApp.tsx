import { CheckCircle2, Download, Share, SquarePlus } from 'lucide-react'
import { ui } from '../lib/ui'
import { detectPlatform, useInstall } from '../store/useInstall'
import { toast } from '../store/useToasts'

/** Settings → Install: add 2027 Chapter to the home screen, dock or Start menu. */
export function InstallApp() {
  const { promptEvent, installed, install } = useInstall()
  const platform = detectPlatform()

  if (installed) {
    return (
      <p className="flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-400">
        <CheckCircle2 className="size-4" aria-hidden /> You are using the installed app.
      </p>
    )
  }

  return (
    <div className="space-y-3 text-sm text-stone-600 dark:text-stone-400">
      <p>Install 2027 Chapter to open it from your home screen or desktop like any other app — full screen, and it works offline.</p>

      {promptEvent ? (
        <button
          type="button"
          className={`${ui.button} ${ui.primary}`}
          onClick={async () => {
            if (await install()) toast('2027 Chapter is installed', '📲')
          }}
        >
          <Download className="size-4" aria-hidden /> Install app
        </button>
      ) : platform === 'ios' ? (
        <ol className="list-decimal space-y-1 pl-5">
          <li>Open this page in <strong>Safari</strong>.</li>
          <li>Tap <Share className="inline size-4 align-text-bottom" aria-label="Share" /> <strong>Share</strong>.</li>
          <li>Tap <SquarePlus className="inline size-4 align-text-bottom" aria-hidden /> <strong>Add to Home Screen</strong>, then <strong>Add</strong>.</li>
        </ol>
      ) : platform === 'mac-safari' ? (
        <p>In Safari, choose <strong>File → Add to Dock…</strong></p>
      ) : platform === 'android' ? (
        <p>In Chrome, tap the <strong>⋮</strong> menu, then <strong>Add to Home screen</strong> or <strong>Install app</strong>.</p>
      ) : (
        <p>
          In Chrome or Edge, click the install icon at the right end of the address bar, or open the <strong>⋮</strong> menu and
          choose <strong>Cast, save and share → Install page as app</strong> (Chrome) or <strong>Apps → Install this site as an app</strong> (Edge).
        </p>
      )}
      <p className="text-xs text-stone-500">Your plan stays on this device either way. The installed app and this browser tab share the same data.</p>
    </div>
  )
}
