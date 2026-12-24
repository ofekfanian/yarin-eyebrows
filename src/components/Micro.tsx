import { useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { healing, microblading, waLink } from '../content'
import { LEFT, TONES, clamp, drawHair, makeHairs, mapEdges, outline, settle, type Hair, type Pt } from '../lib/brow'
import { useCalm, useCanvas } from '../lib/hooks'
import { Heading, WaIcon } from './Bits'
import { Pen } from './Tools'
import { ShinyButton } from './ui/shiny-button'

const E = mapEdges(LEFT, ([x, y]): Pt => [(x - 142) * 1.05 + 90, (y - 550) * 1.18 + 150])

/* "ציירי בעצמך": כל שערה כבר יודעת לאן היא צומחת, והעט רק מעיר אותה */
export function Micro() {
  const { calm } = useCalm()
  const canvas = useRef<HTMLCanvasElement>(null), pen = useRef<HTMLDivElement>(null), count = useRef<HTMLElement>(null)
  const hairs = useMemo<(Hair & { g: number; on: boolean })[]>(() => makeHairs(E, 820, 77, true).map((h) => ({ ...h, g: 0, on: false })), [])
  const line = useMemo(() => outline(E), [])
  const p = useRef({ x: 0, y: 0, on: false, auto: -1, shown: false, idle: true })
  const [done, setDone] = useState(false)

  const wake = (x: number, y: number, r: number) => { for (const h of hairs) if (!h.on && (h.x - x) ** 2 + (h.y - y) ** 2 < r * r) { h.on = true; h.va = (Math.random() - 0.5) * 9 } }

  useCanvas(canvas, (ctx, w, h, t, dt) => {
    const s = Math.min(w / 1000, h / 520), ox = (w - 1000 * s) / 2, oy = (h - 520 * s) / 2, m = p.current
    let px = (m.x - ox) / s, py = (m.y - oy) / s, active = m.on
    if (m.auto >= 0) {
      m.auto += dt / (calm ? 0.01 : 2.6)
      const u = clamp(m.auto), i = Math.floor(u * 26), a = line[i], b = line[line.length - 1 - i]
      const z = (Math.sin(t * 40) + 1) / 2
      px = a[0] + (b[0] - a[0]) * z; py = a[1] + (b[1] - a[1]) * z; active = true
      wake((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 95)
      if (m.auto >= 1) { m.auto = -1; hairs.forEach((q) => { q.on = true }) }
    } else if (m.on) wake(px, py, 40)

    ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s)
    let n = 0
    for (const q of hairs) if (q.on) n++
    const k = n / hairs.length
    if (k > 0.93 && k < 1) hairs.forEach((q) => { q.on = true })
    if ((k === 1) !== done) setDone(k === 1)
    const pct = `${Math.round(k * 100)}%`
    if (count.current && count.current.textContent !== pct) count.current.textContent = pct

    ctx.strokeStyle = '#943d51'; ctx.lineWidth = 2; ctx.setLineDash([8, 9]); ctx.lineDashOffset = calm ? 0 : -t * 14
    ctx.globalAlpha = 0.75 * (1 - k)
    ctx.beginPath(); line.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.stroke(); ctx.setLineDash([])
    settle(hairs, dt)
    for (const q of hairs) {
      if (q.on) q.g = calm ? 1 : Math.min(1, q.g + dt * 4.5)
      ctx.fillStyle = TONES[q.tone]; ctx.globalAlpha = q.on ? 0.94 : 0
      if (q.g) drawHair(ctx, q, 1 - (1 - q.g) ** 3)
    }
    ctx.restore()
    if (pen.current) {
      const show = active || (m.idle && k === 0)
      if (m.idle && k === 0 && !active) { px = 770 - ((t * 0.28) % 1) * 420; py = 250 + Math.sin(t * 9) * 34 }
      pen.current.style.opacity = show ? '1' : '0'
      pen.current.style.transform = `translate(${ox + px * s}px,${oy + py * s}px) rotate(150deg)`
    }
    /* rest once every started hair is grown and still; the hint pen before the first touch keeps moving */
    const moving = m.auto >= 0 || (m.idle && k === 0 && !calm) || hairs.some((q) => q.on && (q.g < 1 || q.a !== 0 || q.va !== 0))
    return moving ? 0 : Infinity
  }, { pointer: true })

  const at = (e: React.PointerEvent) => { const r = canvas.current!.getBoundingClientRect(); p.current.x = e.clientX - r.left; p.current.y = e.clientY - r.top }
  const reset = () => { hairs.forEach((h) => { h.on = false; h.g = 0; h.a = h.va = 0 }); p.current.auto = -1; p.current.idle = true; setDone(false) }

  return (
    <section data-tone="0.875,0.868" className="micro" id="microblading" aria-labelledby="micro-title">
      <div className="micro__top">
        <Heading id="micro-title" title="מיקרובליידינג: שערה אחת בכל פעם">
          <p>מחט דקיקה מציירת קווים דקים כמו שערות, בכיוון הצמיחה הטבעי. ככה זה מרגיש מהצד של המחט:</p>
        </Heading>
      </div>
      <div className="micro__grid">
        <div className="pad">
          <div className="pad__skin" onPointerEnter={(e) => { at(e); if (e.pointerType === 'mouse') p.current.on = true; p.current.idle = false }} onPointerDown={(e) => { at(e); p.current.on = true; p.current.idle = false }}
            onPointerMove={(e) => { at(e) }} onPointerLeave={() => { p.current.on = false }} onPointerUp={(e) => { if (e.pointerType !== 'mouse') p.current.on = false }}>
            <canvas ref={canvas} role="img" aria-label="משטח ציור של גבה" />
            <div className="pad__pen" ref={pen}><Pen /></div>
            <AnimatePresence>{done && <motion.p className="pad__done" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>יצא לך יפה. עכשיו תורך לשבת על הכיסא.</motion.p>}</AnimatePresence>
          </div>
          <div className="pad__bar">
            <span>{done ? 'הגבה מוכנה' : 'ציירי על הגבה'} <b ref={count}>0%</b></span>
            <ShinyButton variant="light" size="sm" onClick={() => { p.current.idle = false; p.current.auto = 0 }} disabled={done}>תציירו בשבילי</ShinyButton>
            <button className="pad__clear" onClick={reset}>מחיקה</button>
          </div>
        </div>
        <div className="micro__info">
          <p className="micro__price"><bdi dir="rtl">{microblading.price.toLocaleString('he-IL')} ₪</bdi></p>
          <p className="micro__inc">{microblading.includes}</p>
          <h3 className="heal__title">תהליך ההחלמה</h3>
          <ol className="heal">
            {healing.map((s, i) => (
              <motion.li key={s.when} initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-10% 0px' }} transition={{ duration: 0.6, delay: i * 0.15 }}>
                <h4>{s.when}</h4><p>{s.text}</p>
              </motion.li>
            ))}
          </ol>
          <p className="heal__end">את התוצאה הסופית רואים רק אחרי שהעור מחלים, ואני תמיד פה בשבילך.</p>
          <ShinyButton href={waLink('היי ירין, אשמח לשמוע על מיקרובליידינג')}><WaIcon /> להתייעצות על מיקרובליידינג</ShinyButton>
        </div>
      </div>
    </section>
  )
}
