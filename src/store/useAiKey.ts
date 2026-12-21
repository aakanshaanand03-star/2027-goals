import { create } from 'zustand'

/**
 * The user's own Anthropic API key. Kept apart from the plan so it is never part of
 * an export, and only ever stored in this browser:
 * - "remember" → localStorage (stays until removed)
 * - otherwise  → sessionStorage (gone when the browser closes)
 */
const KEY = 'chapter.aiKey'

type AiKeyState = {
  apiKey: string | null
  remembered: boolean
  setKey: (apiKey: string, remember: boolean) => void
  clearKey: () => void
}

function read(): { apiKey: string | null; remembered: boolean } {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved) return { apiKey: saved, remembered: true }
    const session = sessionStorage.getItem(KEY)
    if (session) return { apiKey: session, remembered: false }
  } catch {
    /* storage blocked: no key */
  }
  return { apiKey: null, remembered: false }
}

export const useAiKey = create<AiKeyState>((set) => ({
  ...read(),
  setKey: (apiKey, remember) => {
    localStorage.removeItem(KEY)
    sessionStorage.removeItem(KEY)
    ;(remember ? localStorage : sessionStorage).setItem(KEY, apiKey)
    set({ apiKey, remembered: remember })
  },
  clearKey: () => {
    localStorage.removeItem(KEY)
    sessionStorage.removeItem(KEY)
    set({ apiKey: null, remembered: false })
  },
}))

/** A light check that this looks like an Anthropic API key. */
export function looksLikeApiKey(value: string): boolean {
  return /^sk-ant-[A-Za-z0-9_-]{20,}$/.test(value)
}

/** "sk-ant-…a1b2", so the key is never shown in full. */
export function maskKey(key: string): string {
  return `${key.slice(0, 7)}…${key.slice(-4)}`
}
