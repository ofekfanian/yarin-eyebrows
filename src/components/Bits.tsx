import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'motion/react'
import { LEFT, hairPath, makeHairs, mapEdges, type Pt } from '../lib/brow'
import { useCalm } from '../lib/hooks'

/* A small brow, grown by the same engine, opens each section heading. */
const slices = (count: number, thick: number) => {
  const e = mapEdges(LEFT, ([x, y]): Pt => [(x - 142) * 0.255 + 3, (y - 550) * 0.215 + 6])
  const out: string[] = Array(18).fill('')
  for (const h of makeHairs(e, count, 3)) out[Math.min(17, Math.floor(h.u * 18))] += hairPath({ ...h, w: h.w * thick })
  return out
}
const TINY = slices(84, 5), SMALL = slices(170, 2.6), RICH = slices(460, 1.15)
export function BrowMark({ now, rich }: { now?: boolean; rich?: boolean }) {
  const when = now ? { animate: 'on' } : { whileInView: 'on', viewport: { once: true, margin: '-8% 0px' } }
  return (
    <motion.svg className="mark" viewBox="0 0 206 52" aria-hidden="true" initial="off" {...when} transition={{ staggerChildren: 0.045, delayChildren: now ? 0.4 : 0.05 }}>
      {(rich ? RICH : now ? TINY : SMALL).map((d, i) => (
        <motion.path key={i} d={d} variants={{ off: { opacity: 0, y: 5 }, on: { opacity: 1, y: 0 } }} transition={{ duration: 0.3, ease: 'easeOut' }} />
      ))}
    </motion.svg>
  )
}

export function Heading({ title, children, id }: { title: string; children?: React.ReactNode; id?: string }) {
  return (
    <header className="heading">
      <BrowMark />
      <h2 id={id}>
        {title.split(' ').map((w, i) => (
          <span className="heading__clip" key={i}>
            <motion.span initial={{ y: '105%' }} whileInView={{ y: 0 }} viewport={{ once: true, margin: '-10% 0px' }} transition={{ duration: 0.8, delay: 0.12 + i * 0.07, ease: [0.2, 0.8, 0.2, 1] }}>{w}</motion.span>{' '}
          </span>
        ))}
      </h2>
      {children && <motion.div className="heading__sub" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.4 }}>{children}</motion.div>}
    </header>
  )
}

/* The threading thread: a taut line between sections that rings when it is crossed. */
export function Thread({ tone = 'rose' }: { tone?: 'rose' | 'light' }) {
  const { calm } = useCalm()
  const box = useRef<HTMLDivElement>(null)
  const p1 = useRef<SVGPathElement>(null), p2 = useRef<SVGPathElement>(null)
  const seen = useInView(box, { once: true, margin: '-8% 0px' })
  const st = useRef({ amp: 0, at: 500, t: 0, raf: 0 })
  const [W, setW] = useState(1000)
  useEffect(() => {
    const el = box.current!
    const ro = new ResizeObserver(() => setW(el.clientWidth || 1000))
    ro.observe(el)
    const s = st.current
    return () => { ro.disconnect(); cancelAnimationFrame(s.raf) }
  }, [])
  const run = () => {
    const s = st.current
    cancelAnimationFrame(s.raf)
    let last = performance.now()
    const tick = (n: number) => {
      s.t += Math.min(0.04, (n - last) / 1000); last = n
      const y = s.amp * Math.exp(-s.t * 2.6) * Math.cos(s.t * 34)
      const d = (k: number) => `M0 40 Q${s.at} ${40 + y * 2 * k} ${W} 40`
      p1.current?.setAttribute('d', d(1)); p2.current?.setAttribute('d', d(-0.55))
      if (Math.abs(s.amp) * Math.exp(-s.t * 2.6) > 0.25) s.raf = requestAnimationFrame(tick)
      else { p1.current?.setAttribute('d', d(0)); p2.current?.setAttribute('d', d(0)) }
    }
    s.raf = requestAnimationFrame(tick)
  }
  const pluck = (e: React.PointerEvent) => {
    if (calm) return
    const r = box.current!.getBoundingClientRect(), s = st.current
    s.at = e.clientX - r.left; s.amp = Math.max(-26, Math.min(26, (e.movementY || 6) * 2.4)); s.t = 0
    run()
  }
  useEffect(() => {
    if (!seen || calm) return
    const id = setTimeout(() => { const s = st.current; s.at = (box.current?.clientWidth ?? 1000) / 2; s.amp = 16; s.t = 0; run() }, 850)
    return () => clearTimeout(id)
  }, [seen, calm])
  return (
    <div className={`thread thread--${tone}`} ref={box} onPointerEnter={pluck} aria-hidden="true">
      <motion.svg width={W} height="80" initial={{ clipPath: 'inset(0 0 0 100%)' }} animate={seen ? { clipPath: 'inset(0 0 0 0%)' } : undefined} transition={{ duration: 0.9, ease: [0.6, 0, 0.2, 1] }}>
        <path ref={p1} d={`M0 40 Q${W / 2} 40 ${W} 40`} /><path ref={p2} d={`M0 40 Q${W / 2} 40 ${W} 40`} />
      </motion.svg>
    </div>
  )
}

export const WaIcon = () => (
  <svg viewBox="0 0 32 32" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4.6 27.4l1.6-5.6A11.4 11.4 0 1 1 10.500 26z" />
    <path d="M12 11.200c-.8 3.900 4.400 9.200 8.500 8.700l.7-2.300-2.700-1.500-1.300 1.200c-1.500-.6-2.600-1.700-3.200-3.100l1.200-1.300-1.400-2.700z" />
  </svg>
)
