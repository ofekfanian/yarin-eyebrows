import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { MotionConfig, type MotionValue } from 'motion/react'

/* ---------- calm mode: one switch that stills the whole site ---------- */
const Calm = createContext<{ calm: boolean; toggle: () => void }>({ calm: false, toggle: () => {} })
export const useCalm = () => useContext(Calm)

export function CalmProvider({ children }: { children: ReactNode }) {
  const [calm, set] = useState(() => {
    const saved = localStorage.getItem('calm')
    return saved ? saved === '1' : matchMedia('(prefers-reduced-motion: reduce)').matches
  })
  useEffect(() => { document.documentElement.dataset.calm = calm ? '1' : '0' }, [calm])
  const toggle = () => set((c) => { localStorage.setItem('calm', c ? '0' : '1'); return !c })
  return (
    <Calm.Provider value={{ calm, toggle }}>
      <MotionConfig reducedMotion={calm ? 'always' : 'never'}>{children}</MotionConfig>
    </Calm.Provider>
  )
}

/* ---------- canvas that only runs while it is on screen, and only while something moves ---------- */
/** Returns how many seconds the drawing can rest: nothing or 0 for the next frame, Infinity until it is woken. */
export type Frame = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number, dt: number) => number | void

/** `wakeOn`: a scroll value the drawing follows. `pointer`: the drawing reacts to the mouse or finger. */
export function useCanvas(ref: RefObject<HTMLCanvasElement | null>, frame: Frame, { wakeOn, pointer }: { wakeOn?: MotionValue<number>; pointer?: boolean } = {}) {
  const fn = useRef(frame), poke = useRef(() => {})
  useEffect(() => { fn.current = frame; poke.current() })
  useEffect(() => {
    const el = ref.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    let raf = 0, timer = 0, last = 0, t = 0, w = 0, h = 0, on = false
    const loop = (now: number) => {
      const real = last ? (now - last) / 1000 : 0.016
      raf = 0; last = now; t += real
      ctx.clearRect(0, 0, w, h)
      const rest = w && h ? fn.current(ctx, w, h, t, Math.min(real, 0.05)) ?? 0 : Infinity
      if (!on || raf) return
      if (rest <= 0.02) raf = requestAnimationFrame(loop)
      else if (rest === Infinity) last = 0
      else timer = window.setTimeout(wake, rest * 1000)
    }
    const wake = () => { if (on && !raf) { clearTimeout(timer); raf = requestAnimationFrame(loop) } }
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2)
      w = el.clientWidth; h = el.clientHeight
      el.width = Math.round(w * d); el.height = Math.round(h * d)
      ctx.setTransform(d, 0, 0, d, 0, 0)
      wake()
    }
    poke.current = wake
    const ro = new ResizeObserver(size)
    ro.observe(el); size()
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !on) { on = true; last = 0; wake() }
      else if (!e.isIntersecting && on) { on = false; cancelAnimationFrame(raf); clearTimeout(timer); raf = 0 }
    }, { rootMargin: '80px' })
    io.observe(el)
    document.fonts.ready.then(wake)
    const off = wakeOn?.on('change', wake), events = pointer ? ['pointermove', 'pointerdown', 'click'] : []
    events.forEach((n) => addEventListener(n, wake, { passive: true }))
    return () => { on = false; cancelAnimationFrame(raf); clearTimeout(timer); ro.disconnect(); io.disconnect(); off?.(); events.forEach((n) => removeEventListener(n, wake)); poke.current = () => {} }
  }, [ref, wakeOn, pointer])
}
