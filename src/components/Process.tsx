import { useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { LEFT, clamp, drawHair, makeHairs, mapEdges, mix, outline, rng, sample, smooth, type Pt } from '../lib/brow'
import { useCalm, useCanvas } from '../lib/hooks'
import { steps } from '../content'
import { Heading } from './Bits'

/* scene: 1000×760, brow head on the right (reading direction), tail on the left */
const K = 1.02
const E = mapEdges(LEFT, ([x, y]): Pt => [(x - 142) * K + 78, (y - 550) * K + 150])
const ROSE = '#943d51'

const lerpColor = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], t))).join(',')})`

export function Process() {
  const { calm } = useCalm()
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)
  const { scrollYProgress } = useScroll({ target: root, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (calm) return
    setStep(clamp(Math.floor(v * 4), 0, 3))
    if (bar.current) bar.current.style.transform = `scaleX(${v})`
  })

  const art = useMemo(() => {
    const hairs = makeHairs(E, 860, 5)
    const r = rng(91), out = outline(E)
    /* strays grow around the brow, outside the line */
    const strays = Array.from({ length: 96 }, () => {
      const u = 0.03 + r() * 0.94, below = r() < 0.66
      const p = below ? sample(E.bottom, u) : sample(E.top, u)
      const gap = 6 + Math.pow(r(), 1.4) * (below ? 74 : 40)
      return { u, x: p[0] + (r() - 0.5) * 20, y: p[1] + (below ? gap : -gap), ang: Math.PI + (r() - 0.35) * 1.5 + (below ? 0.3 : 0.5), len: 16 + r() * 26, w: 2.4 + r() * 1.6, bend: (r() - 0.5) * 0.5, r: r(), v: 0, tone: 0, a: 0, va: 0, wild: 0, late: false }
    })
    const lashes = Array.from({ length: 34 }, (_, i) => {
      const q = i / 33, a = Math.PI * (0.93 - q * 0.86)
      const x = 500 + Math.cos(a) * 250, y = 470 + Math.sin(a) * 96
      return { u: q, v: 0, x, y, ang: Math.PI / 2 + Math.cos(a) * -0.75, len: 34 + Math.sin(q * Math.PI) * 16 + r() * 8 + (1 - q) * 14, bend: Math.cos(a) * -0.24, w: 3.6, tone: 1, r: r(), a: 0, va: 0, wild: 0, late: false }
    })
    return { hairs, strays, lashes, out }
  }, [])

  useCanvas(canvas, (ctx, w, h, t) => {
    const p = calm ? 1 : clamp(scrollYProgress.get())
    const s = Math.min(w / 1000, h / 700)
    ctx.save()
    ctx.translate((w - 1000 * s) / 2, (h - 700 * s) / 2); ctx.scale(s, s)

    /* closed eye */
    ctx.strokeStyle = '#612433'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'
    ctx.beginPath(); ctx.ellipse(500, 470, 250, 96, 0, Math.PI * 0.07, Math.PI * 0.93); ctx.stroke()
    ctx.globalAlpha = 0.45; ctx.lineWidth = 1.6
    ctx.beginPath(); ctx.ellipse(500, 446, 262, 74, 0, Math.PI * 1.06, Math.PI * 1.94); ctx.stroke()
    ctx.globalAlpha = 0.9; ctx.fillStyle = '#3b1620'
    const flutter = calm ? 0 : Math.sin(t * 0.9) > 0.985 ? 0.1 : 0
    for (const l of art.lashes) drawHair(ctx, l, 1, flutter * Math.cos(l.ang))

    const map = smooth(p, 0.02, 0.17), mapOut = 1 - smooth(p, 0.9, 0.99)
    const knot = clamp((p - 0.27) / 0.21)
    const set = clamp((p - 0.5) / 0.22), tint = clamp((p - 0.76) / 0.2)

    /* hairs: wild → combed → tinted */
    for (const q of art.hairs) {
      const c = smooth(set * 1.25 - q.u * 0.25, 0, 0.8)
      const k = smooth(tint * 1.3 - q.u * 0.3, 0, 0.35)
      if (q.late && k <= 0) continue
      ctx.fillStyle = lerpColor([156, 98, 111], [44, 14, 22], k)
      ctx.globalAlpha = mix(0.74, 0.94, k)
      drawHair(ctx, q, q.late ? k : 1, q.wild * 0.62 * (1 - c), mix(1 + q.r * 0.5, 1, c))
    }

    /* strays: lifted by the passing thread */
    ctx.fillStyle = '#8a5160'
    for (const q of art.strays) {
      const g = clamp((knot * 1.16 - q.u) * 4)
      if (g >= 1) continue
      ctx.save(); ctx.globalAlpha = 0.85 * (1 - g * g)
      ctx.translate((q.r - 0.7) * 90 * g, -150 * g + 210 * g * g * (0.3 + q.r * 0.4)); 
      drawHair(ctx, q, 1, g * (q.r - 0.4) * 5)
      ctx.restore()
    }

    /* mapping lines */
    if (map > 0 && mapOut > 0) {
      const nose: Pt = [905, 650]
      const targets: [Pt, string][] = [[[868, 128], 'התחלה'], [[345, 122], 'קשת'], [[44, 334], 'סיום']]
      ctx.lineWidth = 1.7; ctx.strokeStyle = ROSE; ctx.fillStyle = ROSE
      const dim = mix(1, 0.32, smooth(p, 0.24, 0.32)) * mapOut
      targets.forEach(([q, label], i) => {
        const g = smooth(map * 1.5 - i * 0.25, 0, 1)
        if (!g) return
        ctx.globalAlpha = dim
        ctx.setLineDash([9, 8])
        ctx.beginPath(); ctx.moveTo(nose[0], nose[1]); ctx.lineTo(mix(nose[0], q[0], g), mix(nose[1], q[1], g)); ctx.stroke()
        ctx.setLineDash([])
        ctx.beginPath(); ctx.arc(q[0], q[1], 6.5 * smooth(g, 0.8, 1), 0, 7); ctx.fill()
        ctx.globalAlpha = dim * smooth(g, 0.85, 1)
        ctx.font = `600 ${Math.max(22, 13 / s)}px "Noto Sans Hebrew Variable", sans-serif`; ctx.textAlign = 'center'
        ctx.fillText(label, q[0] + (i === 2 ? 26 : 0), q[1] + (i === 2 ? 58 : -20))
      })
      ctx.globalAlpha = dim * smooth(map, 0.5, 1)
      ctx.beginPath(); ctx.arc(nose[0], nose[1], 5, 0, 7); ctx.fill()
      /* the agreed line */
      const g = smooth(p, 0.13, 0.25)
      if (g > 0) {
        ctx.globalAlpha = 0.9 * mapOut * (1 - smooth(p, 0.72, 0.82) * 0.7); ctx.lineWidth = 2.2
        const n = Math.floor(art.out.length * g)
        ctx.beginPath(); art.out.slice(0, n + 1).forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])))
        if (g >= 1) ctx.closePath()
        ctx.stroke()
      }
    }

    /* the thread: two strands crossing at a knot that travels head → tail */
    const th = smooth(p, 0.235, 0.27) * (1 - smooth(p, 0.485, 0.52))
    if (th > 0) {
      const u = clamp(knot), b = sample(E.bottom, u), a = sample(E.top, u)
      const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2 + 10, tw = calm ? 0 : Math.sin(t * 17) * 13
      ctx.globalAlpha = th; ctx.lineCap = 'round'
      for (const [c, lw] of [['#b85a70', 5], ['#fff4f5', 1.4]] as const) {
        ctx.strokeStyle = c; ctx.lineWidth = lw
        ctx.beginPath()
        ctx.moveTo(x + 250, y - 178); ctx.quadraticCurveTo(x + 70, y - 30 + tw, x, y); ctx.quadraticCurveTo(x - 80, y + 36 - tw, x - 236, y + 196)
        ctx.moveTo(x + 262, y + 128); ctx.quadraticCurveTo(x + 76, y + 26 - tw, x, y); ctx.quadraticCurveTo(x - 80, y - 34 + tw, x - 250, y - 138)
        ctx.stroke()
      }
    }
    /* the tint brush edge */
    if (tint > 0 && tint < 1) {
      const b = sample(E.bottom, tint), a = sample(E.top, tint)
      const gr = ctx.createLinearGradient(a[0], a[1] - 30, b[0], b[1] + 30)
      gr.addColorStop(0, 'rgba(148,61,81,0)'); gr.addColorStop(0.5, 'rgba(148,61,81,.95)'); gr.addColorStop(1, 'rgba(148,61,81,0)')
      ctx.globalAlpha = Math.min(1, tint * 8, (1 - tint) * 8); ctx.strokeStyle = gr; ctx.lineWidth = 5
      ctx.beginPath(); ctx.moveTo(a[0], a[1] - 34); ctx.lineTo(b[0], b[1] + 34); ctx.stroke()
    }
    ctx.restore()
  })

  const jump = (i: number) => {
    const el = root.current!
    const top = el.offsetTop + (el.offsetHeight - innerHeight) * (i / 4 + 0.2)
    scrollTo({ top, behavior: calm ? 'auto' : 'smooth' })
  }

  return (
    <section data-tone="0.957,0.945" className={`process ${calm ? 'process--calm' : ''}`} ref={root} aria-labelledby="process-title">
      <div className="process__stage">
        <div className="process__head"><Heading id="process-title" title="מגבה פרועה לקו מדויק" /></div>
        <canvas className="process__canvas" ref={canvas} role="img" aria-label="הדגמה מצוירת: מיפוי, מיתוח, דיוק וצביעה של גבה" />
        {calm ? (
          <ol className="process__all">{steps.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
        ) : (
          <div className="process__copy">
            <div className="process__now" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={step} initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}>
                  <h3>{steps[step].title}</h3>
                  <p>{steps[step].text}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="process__track"><div ref={bar} /></div>
            <div className="process__nav">
              {steps.map((s, i) => <button key={s.title} className={i === step ? 'is-on' : ''} aria-current={i === step} onClick={() => jump(i)}>{s.title}</button>)}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
