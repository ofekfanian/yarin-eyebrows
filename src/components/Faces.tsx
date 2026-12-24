import { useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { faceShapes } from '../content'
import { clamp, comb, drawHair, makeHairs, mapEdges, mix, paramBrow, settle, type Hair, type Pt } from '../lib/brow'
import { useCalm, useCanvas } from '../lib/hooks'
import { live as tone } from '../lib/tone'
import { Heading } from './Bits'

const BW = 118, GAP = 24, BY = 178
type Face = (typeof faceShapes)[number]['face']
const pair = (b: (typeof faceShapes)[number]['brow']): Hair[][] => {
  const e = paramBrow(b)
  return [1, -1].map((d) => makeHairs(mapEdges(e, ([x, y]): Pt => [d * (GAP + x * BW), BY + y * BW]), 300, 31))
}

export function Faces() {
  const { calm } = useCalm()
  const [i, setI] = useState(0)
  const canvas = useRef<HTMLCanvasElement>(null)
  const sets = useMemo(() => faceShapes.map((f) => pair(f.brow)), [])
  /* the live hairs glide toward the chosen shape, tail last */
  const live = useMemo(() => pair(faceShapes[0].brow), [])
  const face = useRef<Face>({ ...faceShapes[0].face })
  const since = useRef(0)

  useCanvas(canvas, (ctx, w, h, t, dt) => {
    since.current += dt
    const s = Math.min(w / 400, h / 480), F = faceShapes[i].face, f = face.current
    const k = calm ? 1 : 1 - Math.exp(-dt * 6)
    for (const q of ['brow', 'cheek', 'jaw', 'chin'] as const) f[q] += (F[q] - f[q]) * k
    ctx.save(); ctx.translate(w / 2, (h - 470 * s) / 2); ctx.scale(s, s)
    ctx.strokeStyle = tone.accent; ctx.lineWidth = 2; ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(0, 34)
    for (const d of [1, -1]) {
      ctx.moveTo(0, 34)
      ctx.bezierCurveTo(d * f.brow * 0.9, 34, d * f.cheek, 116, d * f.cheek, 222)
      const vx = -(f.cheek - f.jaw) * 0.5 - 26
      ctx.bezierCurveTo(d * f.cheek, 266, d * (f.jaw - vx * 0.6), 298, d * f.jaw, 322)
      ctx.bezierCurveTo(d * (f.jaw + vx * 0.7), 350, d * f.jaw * 0.45, f.chin, 0, f.chin)
    }
    ctx.stroke()
    ctx.lineWidth = 1.7
    for (const d of [1, -1]) {
      ctx.beginPath(); ctx.moveTo(d * 40, 226); ctx.quadraticCurveTo(d * 78, 250, d * 122, 220); ctx.stroke()
      for (let n = 0; n < 9; n++) { const q = n / 8, x = d * mix(46, 121, q), y = 229 + Math.sin(q * Math.PI) * 8 - q * 7; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + d * (1 + q * 4), y + 7, x + d * (1 + q * 10), y + 11 - q * 2); ctx.stroke() }
    }
    ctx.beginPath(); ctx.moveTo(-11, 306); ctx.quadraticCurveTo(0, 315, 11, 306); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(-34, 348); ctx.quadraticCurveTo(-12, 336, 0, 342); ctx.quadraticCurveTo(12, 336, 34, 348); ctx.quadraticCurveTo(0, 372, -34, 348); ctx.quadraticCurveTo(0, 352, 34, 348); ctx.stroke()
    live.forEach((b, n) => {
      settle(b, dt)
      const to = sets[i][n], c = Math.min(b.length, to.length)
      for (let j = 0; j < c; j++) {
        const q = b[j], g = to[j]
        const kk = calm ? 1 : k * clamp((since.current - q.u * 0.45) * 5)
        q.x += (g.x - q.x) * kk; q.y += (g.y - q.y) * kk; q.ang += Math.atan2(Math.sin(g.ang - q.ang), Math.cos(g.ang - q.ang)) * kk; q.len += (g.len - q.len) * kk
        ctx.fillStyle = tone.hair[q.tone]; ctx.globalAlpha = 0.92
        drawHair(ctx, q, 1, calm ? 0 : Math.sin(t * 1.2 - q.u * 5) * 0.02)
      }
    })
    ctx.restore()
  })

  const pick = (n: number) => {
    setI(n); since.current = 0
    if (!calm) live.forEach((b, d) => comb(b, (d ? -1 : 1) * 80, BY, 0, -30, 120))
  }
  const f = faceShapes[i]
  return (
    <section data-tone="0.905,0.892" className="faces" aria-labelledby="faces-title">
      <div className="faces__art"><canvas ref={canvas} role="img" aria-label={`ציור פנים ${f.name} עם הגבה המתאימה`} /></div>
      <div className="faces__copy">
        <Heading id="faces-title" title="איזו גבה מתאימה לפנים שלך?" />
        <div className="faces__tabs" role="group" aria-label="מבנה פנים">
          {faceShapes.map((q, n) => (
            <button key={q.id} aria-pressed={n === i} onClick={() => pick(n)}>
              {n === i && <motion.span className="faces__pill" layoutId="pill" transition={{ type: 'spring', stiffness: 340, damping: 30 }} />}
              <span>{q.name}</span>
            </button>
          ))}
        </div>
        <div className="faces__text" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={f.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -18 }} transition={{ duration: 0.25 }}>
              <h3>{f.title}</h3><p>{f.text}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <p className="faces__note">זו נקודת פתיחה. את הצורה הסופית קובעים יחד מול המראה.</p>
      </div>
    </section>
  )
}
