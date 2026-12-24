/* גוון אחד לכל האתר. רק הבהירות משתנה, לפי מיקום הגלילה.
   כל צבע אחר (טקסט, קווים, קלפים, כפתורים) נגזר מהבהירות הזו, ותמיד בניגודיות קריאה. */
import { useEffect } from 'react'
import { clamp, mix, smooth } from './brow'

const HUE = 6
/* lightness → chroma: pale and soft at the top, rich in the middle, deep at the bottom */
const CHROMA: [number, number][] = [[0.12, 0.03], [0.24, 0.062], [0.3, 0.078], [0.4, 0.1], [0.52, 0.122], [0.66, 0.11], [0.78, 0.078], [0.86, 0.052], [0.92, 0.031], [0.96, 0.016], [1, 0.003]]

function chroma(l: number) {
  for (let i = 1; i < CHROMA.length; i++) if (l <= CHROMA[i][0]) { const [a, x] = CHROMA[i - 1], [b, y] = CHROMA[i]; return mix(x, y, clamp((l - a) / (b - a))) }
  return 0.003
}

type RGB = [number, number, number]
/** oklch(l, chroma(l), HUE) as linear rgb */
function linear(l: number): RGB {
  const c = chroma(l), h = (HUE * Math.PI) / 180, a = c * Math.cos(h), b = c * Math.sin(h)
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3, M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3, S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S, -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S, -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S].map((v) => clamp(v)) as RGB
}
const lum = (l: number) => { const [r, g, b] = linear(l); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
const ratio = (a: number, b: number) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
export const shade = (l: number, alpha = 1) => {
  const [r, g, b] = linear(l).map((v) => Math.round((v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055) * 255))
  return alpha === 1 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${alpha})`
}
/** Start from the wanted lightness and move away from the background until the contrast holds. */
function legible(want: number, bg: number, min: number) {
  const step = want > bg ? 0.01 : -0.01
  let l = want
  while (ratio(l, bg) < min && l + step > 0.1 && l + step <= 1) l += step
  return l
}

export interface Palette { dark: boolean; vars: Record<string, string>; ink: string; accent: string; hair: string[] }

export function palette(bg: number): Palette {
  const dark = lum(bg) < 0.186
  const surface = dark ? bg + 0.05 : Math.min(0.988, bg + 0.034)
  const ink = legible(dark ? 0.96 : 0.24, bg, 4.6), soft = legible(dark ? 0.86 : 0.44, bg, 4.6), accent = legible(dark ? 0.83 : 0.49, bg, 4.6)
  const strong = dark ? 0.94 : 0.26, onStrong = dark ? 0.24 : 0.975
  return {
    dark, ink: shade(ink), accent: shade(accent),
    hair: dark ? [shade(0.95), shade(0.92), shade(0.88), shade(0.84)] : [shade(0.19), shade(0.22), shade(0.26), shade(0.3)],
    vars: {
      '--bg': shade(bg), '--veil': shade(bg, 0.96), '--surface': shade(surface), '--line': shade(dark ? bg + 0.17 : bg - 0.075),
      '--ink': shade(ink), '--soft': shade(soft), '--accent': shade(accent),
      '--strong': shade(strong), '--strong-line': shade(dark ? 0.86 : 0.36), '--on-strong': shade(onStrong), '--on-strong-soft': shade(dark ? 0.42 : 0.84),
      '--glow': shade(dark ? 0.74 : 0.7), '--shine': shade(dark ? 0.5 : 0.93),
    },
  }
}

/* what the canvases draw with. Every tone on the site is light, so ink and accent are the same all the way down */
export const live: Palette = palette(0.9)

const LIGHT = 0.968, DEEP = 0.868
const green = (l: number) => linear(l)[1] ** (1 / 2.4)
const deep = (l: number) => clamp((green(LIGHT) - green(l)) / (green(LIGHT) - green(DEEP)))

/** Sections carry data-tone="from,to". Between two sections the tone glides from one to the next.
    Only the opacity of one fixed layer changes while scrolling, which costs the phone almost nothing.
    Cards and lines get the shade of their own section once, when the page opens. */
export function useTone(key: unknown) {
  useEffect(() => {
    const root = document.documentElement, meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    const veil = document.createElement('div'), sticky = document.querySelectorAll<HTMLElement>('[data-tone-live]')
    veil.className = 'tone'; veil.style.background = shade(DEEP); document.body.prepend(veil)
    const base = { ...palette(LIGHT).vars, '--accent': palette(DEEP).vars['--accent'] }
    for (const k in base) root.style.setProperty(k, base[k as keyof typeof base])
    document.querySelectorAll<HTMLElement>('[data-tone]').forEach((el) => {
      const [a, b] = el.dataset.tone!.split(',').map(Number), v = palette((a + b) / 2).vars
      for (const k of ['--bg', '--surface', '--line']) el.style.setProperty(k, v[k])
    })
    let stops: [number, number][] = [], raf = 0, last = 0, now = -1
    const measure = () => {
      stops = []
      document.querySelectorAll<HTMLElement>('[data-tone]').forEach((el) => {
        const [a, b] = el.dataset.tone!.split(',').map(Number), top = el.getBoundingClientRect().top + scrollY, m = Math.min(innerHeight * 0.17, el.offsetHeight * 0.3)
        stops.push([top + m, a], [top + el.offsetHeight - m, b])
      })
    }
    const target = () => {
      const y = scrollY + innerHeight * 0.56
      if (!stops.length) return LIGHT
      if (y <= stops[0][0]) return stops[0][1]
      for (let i = 1; i < stops.length; i++) if (y <= stops[i][0]) { const [a, x] = stops[i - 1], [b, z] = stops[i]; return mix(x, z, smooth(y, a, b)) }
      return stops[stops.length - 1][1]
    }
    const tick = (ms: number) => {
      const t = target(), dt = last ? Math.min((ms - last) / 1000, 0.25) : 0.016
      last = ms
      now = now < 0 ? t : now + (t - now) * (1 - Math.exp(-dt * 11))
      if (Math.abs(t - now) < 0.0008) now = t
      veil.style.opacity = deep(now).toFixed(3)
      sticky.forEach((el) => { el.style.backgroundColor = shade(now) })
      if (now !== t) { raf = requestAnimationFrame(tick); return }
      raf = last = 0
      meta?.setAttribute('content', shade(now))
    }
    const wake = () => { if (!raf) raf = requestAnimationFrame(tick) }
    const ro = new ResizeObserver(() => { measure(); wake() })
    ro.observe(document.body)
    measure(); wake()
    addEventListener('scroll', wake, { passive: true }); addEventListener('resize', wake)
    return () => { veil.remove(); cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('scroll', wake); removeEventListener('resize', wake) }
  }, [key])
}
