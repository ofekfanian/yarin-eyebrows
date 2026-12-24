/* העדפות נגישות. נשמרות במכשיר של הגולשת ומוחלות לפני שהעמוד נטען. */
export interface Prefs { size: 0 | 1 | 2 | 3; contrast: boolean; links: boolean; spacing: boolean }
export const SIZES = [1, 1.15, 1.3, 1.5]
export const NONE: Prefs = { size: 0, contrast: false, links: false, spacing: false }

export function readPrefs(): Prefs {
  try { return { ...NONE, ...JSON.parse(localStorage.getItem('a11y') ?? '{}') } } catch { return NONE }
}
export function applyPrefs(p: Prefs) {
  const el = document.documentElement, flag = (k: string, on: boolean) => { if (on) el.dataset[k] = '1'; else delete el.dataset[k] }
  el.style.setProperty('--fs', String(SIZES[p.size] ?? 1))
  el.style.setProperty('--fsh', String(Math.min(SIZES[p.size] ?? 1, 1.2)))
  if (p.size >= 2) el.dataset.big = '1'; else delete el.dataset.big
  flag('contrast', p.contrast); flag('links', p.links); flag('spacing', p.spacing)
}
export function savePrefs(p: Prefs) {
  applyPrefs(p)
  try { localStorage.setItem('a11y', JSON.stringify(p)) } catch { /* private mode: applies to this visit only */ }
}
applyPrefs(readPrefs())
