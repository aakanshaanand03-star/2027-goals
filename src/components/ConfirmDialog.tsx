import type { ReactNode } from 'react'
import { ui } from '../lib/ui'
import { Modal } from './Modal'

/** "Are you sure?" dialog for actions that can't be undone. */
export function ConfirmDialog({ open, title, children, confirmLabel, onConfirm, onCancel }: {
  open: boolean
  title: string
  children: ReactNode
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title}>
      <div className="text-sm text-stone-600 dark:text-stone-400">{children}</div>
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" className={`${ui.button} ${ui.secondary}`} onClick={onCancel} autoFocus>
          Cancel
        </button>
        <button type="button" className={`${ui.button} ${ui.danger}`} onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
