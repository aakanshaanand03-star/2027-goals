import { create } from 'zustand'

/**
 * "Install as an app". Chrome, Edge and Android fire `beforeinstallprompt` once, early,
 * when the app can be installed; we keep it so the Install button can use it later.
 * Safari (iPhone, iPad, Mac) has no such event: people use Share → Add to Home Screen.
 */
type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }

type InstallState = {
  promptEvent: InstallPromptEvent | null
  installed: boolean
  install: () => Promise<boolean>
}

const runningAsApp = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true)

export const useInstall = create<InstallState>((set, get) => ({
  promptEvent: null,
  installed: runningAsApp(),
  install: async () => {
    const event = get().promptEvent
    if (!event) return false
    await event.prompt()
    const { outcome } = await event.userChoice
    set({ promptEvent: null })
    return outcome === 'accepted'
  },
}))

export function listenForInstall() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault() // show our own button instead of the browser's mini bar
    useInstall.setState({ promptEvent: e as InstallPromptEvent })
  })
  window.addEventListener('appinstalled', () => useInstall.setState({ installed: true, promptEvent: null }))
}

export type Platform = 'ios' | 'android' | 'mac-safari' | 'desktop'
export function detectPlatform(ua = navigator.userAgent): Platform {
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios'
  if (/Android/.test(ua)) return 'android'
  if (/Macintosh/.test(ua) && /Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua)) return 'mac-safari'
  return 'desktop'
}
