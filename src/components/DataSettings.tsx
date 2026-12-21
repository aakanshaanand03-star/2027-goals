import { Download, Trash2, Upload } from 'lucide-react'
import { useRef, useState, type ChangeEvent } from 'react'
import { backupFileName, BACKUP_MAX_BYTES, describePlan, makeBackup, readBackup } from '../lib/backup'
import { todayISO } from '../lib/dates'
import { emptyPlan } from '../lib/planData'
import type { PlanData } from '../lib/types'
import { ui } from '../lib/ui'
import { useAiKey } from '../store/useAiKey'
import { dataOf, usePlanStore } from '../store/usePlanStore'
import { toast } from '../store/useToasts'
import { ConfirmDialog } from './ConfirmDialog'


/** Settings → Your data: download a backup, restore one, or delete everything. */
export function DataSettings() {
  const update = usePlanStore((s) => s.update)
  const clearKey = useAiKey((s) => s.clearKey)
  const fileInput = useRef<HTMLInputElement>(null)
  const [restoring, setRestoring] = useState<{ plan: PlanData; exportedAt: string | null } | null>(null)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)

  const download = () => {
    const text = makeBackup(dataOf(usePlanStore.getState()))
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = backupFileName(todayISO())
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast('Backup downloaded', '💾')
  }

  const pickFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = '' // so choosing the same file again still works
    if (!file) return
    if (file.size > BACKUP_MAX_BYTES) {
      setError('This file is too big to be a 2027 Chapter backup.')
      return
    }
    const result = readBackup(await file.text())
    if (!result.ok) {
      setError(result.error)
      return
    }
    setError('')
    setRestoring({ plan: result.plan, exportedAt: result.exportedAt })
  }

  return (
    <div className="space-y-4 text-sm">
      <p className="text-stone-600 dark:text-stone-400">
        Everything is saved only in this browser. Download a backup now and then, so you can move to another device or
        recover if the browser data is cleared. Backups never include your AI key.
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={`${ui.button} ${ui.secondary}`} onClick={download}>
          <Download className="size-4" aria-hidden /> Download backup
        </button>
        <button type="button" className={`${ui.button} ${ui.secondary}`} onClick={() => fileInput.current?.click()}>
          <Upload className="size-4" aria-hidden /> Restore from backup
        </button>
        <input ref={fileInput} type="file" accept=".json,application/json" className="hidden" onChange={pickFile} aria-label="Choose a backup file" />
      </div>
      {error && <p role="alert" className="text-rose-600 dark:text-rose-400">{error}</p>}

      <div className="border-t border-stone-100 pt-4 dark:border-stone-800">
        <button type="button" className={`${ui.button} ${ui.secondary} hover:!text-rose-600`} onClick={() => setDeleting(true)}>
          <Trash2 className="size-4" aria-hidden /> Delete everything
        </button>
      </div>

      <ConfirmDialog
        open={restoring !== null}
        title="Restore this backup?"
        confirmLabel="Replace my plan"
        onCancel={() => setRestoring(null)}
        onConfirm={() => {
          if (restoring) {
            const plan = restoring.plan
            update(() => plan)
            toast('Backup restored', '✅')
          }
          setRestoring(null)
        }}
      >
        {restoring && (
          <>
            <p>
              The backup{restoring.exportedAt ? ` from ${new Date(restoring.exportedAt).toLocaleDateString()}` : ''} has{' '}
              <strong>{describePlan(restoring.plan)}</strong>.
            </p>
            <p className="mt-2">It will replace everything in the app now ({describePlan(dataOf(usePlanStore.getState()))}).</p>
          </>
        )}
      </ConfirmDialog>

      <ConfirmDialog
        open={deleting}
        title="Delete everything?"
        confirmLabel="Delete everything"
        onCancel={() => setDeleting(false)}
        onConfirm={() => {
          clearKey()
          localStorage.removeItem('chapter.aiUsage')
          sessionStorage.removeItem('chapter.greeted')
          update(() => emptyPlan())
          setDeleting(false)
        }}
      >
        <p>Your name, goals, chapters, tasks, habits, reviews and AI key will be removed from this device. This can’t be undone.</p>
        <p className="mt-2">Tip: download a backup first if you might want it back.</p>
      </ConfirmDialog>
    </div>
  )
}
