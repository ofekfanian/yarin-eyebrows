import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { MotionConfig } from 'motion/react'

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

/* ---------- canvas that only runs while it is on screen ---------- */
export type Frame = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number, dt: number) => void

export function useCanvas(ref: RefObject<HTMLCanvasElement | null>, frame: Frame) {
  const fn = useRef(frame)
  useEffect(() => { fn.current = frame })
  useEffect(() => {
    const el = ref.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    let raf = 0, last = 0, t = 0, w = 0, h = 0, on = false
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2)
      w = el.clientWidth; h = el.clientHeight
      el.width = Math.round(w * d); el.height = Math.round(h * d)
      ctx.setTransform(d, 0, 0, d, 0, 0)
    }
    const loop = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016
      last = now; t += dt
      ctx.clearRect(0, 0, w, h)
      if (w && h) fn.current(ctx, w, h, t, dt)
      raf = requestAnimationFrame(loop)
    }
    const ro = new ResizeObserver(size)
    ro.observe(el); size()
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !on) { on = true; last = 0; raf = requestAnimationFrame(loop) }
      else if (!e.isIntersecting && on) { on = false; cancelAnimationFrame(raf) }
    }, { rootMargin: '80px' })
    io.observe(el)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect() }
  }, [ref])
}
