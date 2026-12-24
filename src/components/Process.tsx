import { useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { IDEAL as E, clamp, drawHair, makeHairs, mix, outline, rng, sample, smooth, type Pt } from '../lib/brow'
import { useCalm, useCanvas } from '../lib/hooks'
import { steps } from '../content'
import { Heading } from './Bits'

/* The scene is measured on a real face (the opening photo), viewer's left side: brow, eye and nose in true proportion.
   The three classic mapping lines leave the wing of the nose and pass through the inner corner of the eye (start),
   the outer edge of the iris (arch) and the outer corner of the eye (tail). */
const VIEW = { x: 226, y: 468, w: 716, h: 856 }
const NOSE: Pt = [718, 1275]
const POINTS: { at: Pt; label: string; dx: number; dy: number }[] = [
  { at: [850, 640], label: 'התחלה', dx: 26, dy: -20 },
  { at: [500, 564], label: 'קשת', dx: 0, dy: -20 },
  { at: [322, 694], label: 'סיום', dx: -26, dy: -16 },
]
const EYE = { inner: [795, 903] as Pt, outer: [454, 887] as Pt, iris: [650, 866] as Pt, r: 59 }
/* upper lid, open and closed: inner corner → outer corner */
const LID_OPEN: Pt[] = [[795, 903], [758, 846], [646, 797], [545, 838], [508, 853], [480, 871], [454, 887]]
const LID_SHUT: Pt[] = [[795, 903], [742, 928], [640, 938], [560, 924], [518, 916], [482, 902], [454, 887]]
const LOWER: Pt[] = [[454, 887], [510, 923], [690, 943], [795, 903]]
const curve = (ctx: CanvasRenderingContext2D, p: Pt[], move = true) => {
  if (move) ctx.moveTo(p[0][0], p[0][1])
  for (let i = 1; i < p.length; i += 3) ctx.bezierCurveTo(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], p[i + 2][0], p[i + 2][1])
}
/** The point at a share of the curve's real length, so lashes are evenly spaced. */
const along = (p: Pt[], share: number): Pt => {
  const pts = Array.from({ length: 41 }, (_, i) => onCurve(p, i / 40)), run = [0]
  for (let i = 1; i < pts.length; i++) run.push(run[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  const want = share * run[40], i = Math.max(1, run.findIndex((v) => v >= want)), k = (want - run[i - 1]) / (run[i] - run[i - 1] || 1)
  return [mix(pts[i - 1][0], pts[i][0], k), mix(pts[i - 1][1], pts[i][1], k)]
}
const onCurve = (p: Pt[], t: number): Pt => {
  const n = (p.length - 1) / 3, i = Math.min(n - 1, Math.floor(t * n)), u = t * n - i, v = 1 - u, [a, b, c, d] = p.slice(i * 3, i * 3 + 4)
  return [0, 1].map((k) => v ** 3 * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u ** 3 * d[k]) as Pt
}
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
    const hairs = makeHairs(E, 1000, 5, true)
    const r = rng(91), out = outline(E)
    /* strays grow around the brow, outside the line */
    const strays = Array.from({ length: 84 }, () => {
      const u = 0.03 + r() * 0.94, below = r() < 0.66
      const p = below ? sample(E.bottom, u) : sample(E.top, u)
      const gap = 5 + Math.pow(r(), 1.4) * (below ? 50 : 26)
      return { u, x: p[0] + (r() - 0.5) * 14, y: p[1] + (below ? gap : -gap), ang: Math.PI + (r() - 0.35) * 1.5 + (below ? 0.3 : 0.5), len: 11 + r() * 18, w: 1.7 + r() * 1.1, bend: (r() - 0.5) * 0.5, r: r(), v: 0, tone: 0, a: 0, va: 0, wild: 0, late: false }
    })
    return { hairs, strays, out }
  }, [])

  useCanvas(canvas, (ctx, w, h, t) => {
    const p = calm ? 1 : clamp(scrollYProgress.get())
    const s = Math.min(w / VIEW.w, h / VIEW.h)
    ctx.save()
    ctx.translate((w - VIEW.w * s) / 2 - VIEW.x * s, (h - VIEW.h * s) / 2 - VIEW.y * s); ctx.scale(s, s)
    ctx.lineCap = ctx.lineJoin = 'round'

    /* the eye, with a natural blink now and then */
    const beat = t % 5.2, shut = calm ? 0 : smooth(beat, 4.7, 4.82) * (1 - smooth(beat, 4.88, 5.06))
    const lid = LID_OPEN.map((q, i): Pt => [mix(q[0], LID_SHUT[i][0], shut), mix(q[1], LID_SHUT[i][1], shut)])
    ctx.strokeStyle = ctx.fillStyle = '#3b1620'
    ctx.save()
    ctx.beginPath(); curve(ctx, lid); curve(ctx, LOWER, false); ctx.closePath(); ctx.clip()
    ctx.globalAlpha = 0.16; ctx.beginPath(); ctx.arc(EYE.iris[0], EYE.iris[1], EYE.r, 0, 7); ctx.fill()
    ctx.globalAlpha = 0.85; ctx.lineWidth = 2.4; ctx.stroke()
    ctx.lineWidth = 0.9; ctx.globalAlpha = 0.45; ctx.beginPath()
    for (let i = 0; i < 44; i++) { const g = (i / 44) * Math.PI * 2, r0 = 27 + (i % 3) * 3, r1 = EYE.r - 5 - (i % 2) * 7; ctx.moveTo(EYE.iris[0] + Math.cos(g) * r0, EYE.iris[1] + Math.sin(g) * r0); ctx.lineTo(EYE.iris[0] + Math.cos(g) * r1, EYE.iris[1] + Math.sin(g) * r1) }
    ctx.stroke()
    ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(EYE.iris[0], EYE.iris[1], 23, 0, 7); ctx.fill()
    ctx.fillStyle = '#fff'; ctx.globalAlpha = 0.92; ctx.beginPath(); ctx.arc(EYE.iris[0] + 12, EYE.iris[1] - 13, 7, 0, 7); ctx.fill()
    ctx.restore()
    ctx.fillStyle = '#3b1620'
    ctx.globalAlpha = 0.92; ctx.lineWidth = 3.4; ctx.beginPath(); curve(ctx, lid); ctx.stroke()
    ctx.globalAlpha = 0.6; ctx.lineWidth = 1.8; ctx.beginPath(); curve(ctx, LOWER); ctx.stroke()
    ctx.globalAlpha = 0.38; ctx.lineWidth = 1.5; ctx.beginPath(); curve(ctx, [[784, 852], [734, 776], [586, 728], [462, 822]]); ctx.stroke()
    /* lashes fan out from the lid, longest at the outer third */
    for (let i = 0; i < 46; i++) {
      const q = 0.13 + (i / 45) * 0.87, a = along(lid, q), up = mix(-1.3, -2.66, q), g = mix(up, -up * 0.6 + Math.PI * 0.1, shut), l = (9 + 29 * smooth(q, 0, 0.72)) * (0.84 + ((i * 7) % 5) * 0.07)
      ctx.globalAlpha = 0.92
      drawHair(ctx, { u: q, v: 0, x: a[0], y: a[1], ang: g, len: l, bend: -0.24, w: 2.1, tone: 0, r: 0, a: 0, va: 0, wild: 0, late: false })
    }
    for (let i = 0; i < 24; i++) {
      const q = 0.05 + (i / 23) * 0.74, a = along(LOWER, q)
      ctx.globalAlpha = 0.5
      drawHair(ctx, { u: q, v: 0, x: a[0], y: a[1], ang: mix(2.35, 1.3, q), len: 11 + ((i * 5) % 4) * 2, bend: 0.14, w: 1.3, tone: 0, r: 0, a: 0, va: 0, wild: 0, late: false })
    }
    /* the nose: bridge, nostril and the wing, where the ruler rests */
    ctx.globalAlpha = 0.26; ctx.lineWidth = 1.7; ctx.beginPath(); curve(ctx, [[884, 748], [868, 880], [858, 1010], [832, 1124]]); ctx.stroke()
    ctx.globalAlpha = 0.5; ctx.beginPath(); curve(ctx, [[770, 1302], [784, 1270], [828, 1264], [850, 1290], [832, 1284], [792, 1286], [770, 1302]]); ctx.fill()
    ctx.globalAlpha = 0.6; ctx.lineWidth = 2; ctx.beginPath(); curve(ctx, [[784, 1176], [734, 1186], [702, 1234], [716, 1280], [727, 1310], [756, 1316], [776, 1308], [810, 1326], [852, 1322], [884, 1304]]); ctx.stroke()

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
      if (q.late) ctx.globalAlpha *= smooth(k, 0, 1)
      drawHair(ctx, q, 1, q.wild * 0.62 * (1 - c), mix(1 + q.r * 0.6, 1, c))
    }

    /* strays: lifted by the passing thread */
    ctx.fillStyle = '#8a5160'
    for (const q of art.strays) {
      const g = clamp((knot * 1.16 - q.u) * 4)
      if (g >= 1) continue
      ctx.save(); ctx.globalAlpha = 0.85 * (1 - g * g)
      ctx.translate((q.r - 0.7) * 66 * g, -110 * g + 150 * g * g * (0.3 + q.r * 0.4))
      drawHair(ctx, q, 1, g * (q.r - 0.4) * 5)
      ctx.restore()
    }

    /* mapping lines */
    if (map > 0 && mapOut > 0) {
      ctx.lineWidth = 1.6; ctx.strokeStyle = ctx.fillStyle = ROSE
      const dim = mix(1, 0.34, smooth(p, 0.24, 0.32)) * mapOut
      POINTS.forEach(({ at: q, label, dx, dy }, i) => {
        const g = smooth(map * 1.5 - i * 0.25, 0, 1)
        if (!g) return
        /* each line runs through its landmark and a little past the brow */
        const len = Math.hypot(q[0] - NOSE[0], q[1] - NOSE[1]), k = 1 + (i ? 30 : 104) / len, end: Pt = [mix(NOSE[0], q[0], k), mix(NOSE[1], q[1], k)]
        ctx.globalAlpha = dim; ctx.setLineDash([8, 7])
        ctx.beginPath(); ctx.moveTo(NOSE[0], NOSE[1]); ctx.lineTo(mix(NOSE[0], end[0], g), mix(NOSE[1], end[1], g)); ctx.stroke(); ctx.setLineDash([])
        const seen = smooth(g, 0.82, 1)
        ctx.globalAlpha = dim * seen
        ctx.beginPath(); ctx.arc(q[0], q[1], 7, 0, 7); ctx.fillStyle = '#fff4f5'; ctx.fill(); ctx.lineWidth = 2.6; ctx.stroke(); ctx.lineWidth = 1.6; ctx.fillStyle = ROSE
        ctx.font = `600 ${Math.max(21, 13 / s)}px "Noto Sans Hebrew Variable", sans-serif`; ctx.textAlign = 'center'
        ctx.fillText(label, end[0] + dx, end[1] + dy)
      })
      /* the tail never drops below the start of the brow */
      const level = smooth(p, 0.12, 0.19)
      if (level > 0) { ctx.globalAlpha = dim * 0.5; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(874, 710); ctx.lineTo(mix(874, 296, level), 710); ctx.stroke(); ctx.lineWidth = 1.6 }
      ctx.globalAlpha = dim * smooth(map, 0, 0.3)
      ctx.beginPath(); ctx.arc(NOSE[0], NOSE[1], 5.5, 0, 7); ctx.fill()
      /* the agreed line */
      const g = smooth(p, 0.13, 0.25)
      if (g > 0) {
        ctx.globalAlpha = 0.9 * mapOut * (1 - smooth(p, 0.72, 0.82) * 0.7); ctx.lineWidth = 1.9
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
      const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2 + 6, tw = calm ? 0 : Math.sin(p * 1100) * 9
      ctx.globalAlpha = th; ctx.lineCap = 'round'
      for (const [c, lw] of [['#b85a70', 3.8], ['#fff4f5', 1.1]] as const) {
        ctx.strokeStyle = c; ctx.lineWidth = lw
        ctx.beginPath()
        ctx.moveTo(x + 176, y - 124); ctx.quadraticCurveTo(x + 50, y - 22 + tw, x, y); ctx.quadraticCurveTo(x - 56, y + 25 - tw, x - 166, y + 138)
        ctx.moveTo(x + 184, y + 90); ctx.quadraticCurveTo(x + 54, y + 18 - tw, x, y); ctx.quadraticCurveTo(x - 56, y - 24 + tw, x - 176, y - 97)
        ctx.stroke()
      }
    }
    ctx.restore()
    return calm ? Infinity : beat < 4.68 ? 4.7 - beat : 0
  }, { wakeOn: scrollYProgress })

  const jump = (i: number) => {
    const el = root.current!
    const top = el.offsetTop + (el.offsetHeight - innerHeight) * (i / 4 + 0.2)
    scrollTo({ top, behavior: calm ? 'auto' : 'smooth' })
  }

  return (
    <section data-tone="0.949,0.943" className={`process ${calm ? 'process--calm' : ''}`} ref={root} aria-labelledby="process-title">
      <div className="process__stage">
        <div className="process__head"><Heading id="process-title" title="מגבה פרועה לקו מדויק" /></div>
        <canvas className="process__canvas" ref={canvas} role="img" aria-label="הדגמה מצוירת: מיפוי, מיתוח, דיוק וצביעה של גבה" />
        {calm ? (
          <ol className="process__all">{steps.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
        ) : (
          <div className="process__copy">
            <ol className="sr">{steps.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
            <div className="process__now" aria-hidden="true">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={step} initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}>
                  <p className="process__step">{steps[step].title}</p>
                  <p>{steps[step].text}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="process__track"><div ref={bar} /></div>
            <div className="process__nav" role="group" aria-label="מעבר בין השלבים">
              {steps.map((s, i) => <button key={s.title} className={i === step ? 'is-on' : ''} aria-current={i === step} onClick={() => jump(i)}>{s.title}</button>)}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
