import { create } from 'zustand'

export type Toast = { id: number; emoji: string; message: string }

type ToastStore = {
  toasts: Toast[]
  show: (message: string, emoji?: string) => void
  dismiss: (id: number) => void
}

let nextId = 1
const SHOW_MS = 3500

/** Short messages that pop up at the bottom and fade away by themselves. */
export const useToasts = create<ToastStore>()((set, get) => ({
  toasts: [],
  show: (message, emoji = '✨') => {
    const id = nextId++
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, emoji, message }] }))
    setTimeout(() => get().dismiss(id), SHOW_MS)
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

export const toast = (message: string, emoji?: string) => useToasts.getState().show(message, emoji)
