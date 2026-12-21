export function newId(): string {
  return crypto.randomUUID()
}

/** Collapse spaces and trim, then cut to `max` characters. */
export function cleanText(value: string, max: number): string {
  return value.replace(/\s+/g, ' ').trim().slice(0, max)
}

/** Like cleanText but keeps line breaks (for longer notes). */
export function cleanMultiline(value: string, max: number): string {
  return value
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, max)
}
