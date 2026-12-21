import type { ISODate } from './dates'
import { sanitizePlan } from './planData'
import type { PlanData } from './types'

/**
 * Backups: the whole plan as a JSON file the user keeps. Your AI key is never in
 * it (the key is stored separately). Restoring checks every field, the same way
 * saved data is checked when the app opens, so a damaged or edited file can't
 * break the app.
 */
const APP = '2027-chapter'
const FORMAT_VERSION = 1
export const BACKUP_MAX_BYTES = 5 * 1024 * 1024

type BackupFile = { app: typeof APP; version: number; exportedAt: string; data: PlanData }

export function makeBackup(plan: PlanData, now = new Date()): string {
  const file: BackupFile = { app: APP, version: FORMAT_VERSION, exportedAt: now.toISOString(), data: plan }
  return JSON.stringify(file, null, 2)
}

export function backupFileName(today: ISODate): string {
  return `2027-chapter-backup-${today}.json`
}

export type RestoreResult = { ok: true; plan: PlanData; exportedAt: string | null } | { ok: false; error: string }

export function readBackup(text: string): RestoreResult {
  if (text.length > BACKUP_MAX_BYTES) return { ok: false, error: 'This file is too big to be a 2027 Chapter backup.' }
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return { ok: false, error: 'This file could not be read. Choose a .json backup made by 2027 Chapter.' }
  }
  const file = parsed as Partial<BackupFile> | null
  if (!file || typeof file !== 'object' || file.app !== APP || typeof file.data !== 'object') {
    return { ok: false, error: 'This is not a 2027 Chapter backup.' }
  }
  if (typeof file.version !== 'number' || file.version > FORMAT_VERSION) {
    return { ok: false, error: 'This backup was made by a newer version of the app.' }
  }
  const plan = sanitizePlan(file.data)
  if (!plan.profile.name) return { ok: false, error: 'This backup has no name in it, so it looks damaged.' }
  return { ok: true, plan, exportedAt: typeof file.exportedAt === 'string' ? file.exportedAt : null }
}

/** A short summary like "3 goals, 4 chapters, 12 tasks, 2 habits". */
export function describePlan(plan: PlanData): string {
  const n = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`
  return [n(plan.goals.length, 'goal'), n(plan.chapters.length, 'chapter'), n(plan.tasks.length, 'task'), n(plan.habits.length, 'habit')].join(', ')
}
