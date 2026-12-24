import { useMemo, useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { LEFT, PHOTO, RIGHT, TONES, clamp, comb, drawHair, makeHairs, mix, outline, pathOf, sample, settle, smooth, type Hair, type Pt } from '../lib/brow'
import { useCalm, useCanvas } from '../lib/hooks'
import { studio, waLink } from '../content'
import { asset } from '../lib/asset'
import { Pen, Spoolie } from './Tools'
import { ShinyButton } from './ui/shiny-button'

const START = 0.5, EACH = 1.55, DONE = START + EACH * 2 + 0.35
const OUT = [RIGHT, LEFT].map((e) => {
  const p = e === LEFT ? outline(e).reverse() : outline(e) // same winding, so the two windows merge
  const c: Pt = [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length]
  /* each window starts as the brow outline and relaxes into an ellipse while it grows */
  const n = p.length
  const o = p.map((_, i): Pt => {
    const th = e === LEFT ? -((n - 1 - i) / n) * Math.PI * 2 : Math.PI + (i / n) * Math.PI * 2
    return [c[0] + Math.cos(th) * 390, c[1] + Math.sin(th) * 190]
  })
  return { p, c, o }
})

export function Hero() {
  const { calm } = useCalm()
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const photo = useRef<HTMLDivElement>(null)
  const img = useRef<HTMLImageElement>(null)
  const pen = useRef<HTMLDivElement>(null)
  const brush = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const mouse = useRef({ x: 0, y: 0, vx: 0, vy: 0, on: false, fine: false })

  const brows = useMemo<Hair[][]>(() => [makeHairs(RIGHT, 780, 11), makeHairs(LEFT, 780, 23)], [])

  const { scrollYProgress } = useScroll({ target: root, offset: ['start start', 'end end'] })
  const copyO = useTransform(() => 1 - smooth(scrollYProgress.get(), 0.035, 0.14))
  const copyY = useTransform(() => Math.max(0, scrollYProgress.get() - 0.03) * 420)
  const endO = useTransform(() => smooth(scrollYProgress.get(), 0.66, 0.8))
  const endY = useTransform(() => 46 * (1 - smooth(scrollYProgress.get(), 0.66, 0.84)))

  useCanvas(canvas, (ctx, w, h, time, dt) => {
    const t = calm ? 99 : time
    const p = calm ? 0 : scrollYProgress.get()
    const tall = w / h < 1.05
    const e = smooth(p, 0.12, 0.64)

    /* the photo and the drawn brows share one transform, so the drawing sits exactly on the real brows */
    const s0 = Math.min((w * (tall ? 0.93 : 0.8)) / 1755, (h * 1.5) / 1755)
    const s1 = tall ? Math.max((h / PHOTO.h) * 1.02, w / 860) : Math.max(w / PHOTO.w, h / PHOTO.h)
    const s = s0 * Math.pow(s1 / s0, e)
    const y0 = h * (tall ? 0.32 : 0.285) - 650 * s0
    const x1 = tall ? w / 2 - 1530 * s1 : (w - PHOTO.w * s1) / 2
    const y1 = clamp(h * 0.46 - 780 * s1, h - PHOTO.h * s1, 0)
    const ox = mix(w / 2 - 1019 * s0, x1, e), mid = mix(y0, y1, e), oy = Math.max(mid, mix(mid, h - PHOTO.h * s, smooth(e, 0.05, 0.4)))

    /* 1. photo seen through brow-shaped windows that grow until they cover the screen */
    if (photo.current && img.current) {
      const show = smooth(p, 0.05, 0.1)
      photo.current.style.opacity = String(show)
      img.current.style.transform = `translate(${ox}px,${oy}px) scale(${(s * PHOTO.w) / 1000})`
      if (e >= 0.995) photo.current.style.clipPath = 'none'
      else {
        const k = 1.05 * Math.exp(e * 3.7), soft = smooth(e, 0.02, 0.4)
        const d = OUT.map(({ p: pts, c, o }) => pathOf(pts.map(([x, y], i): Pt => [mix(x, o[i][0], soft), mix(y, o[i][1], soft)]), ([x, y]) => [ox + s * (c[0] + (x - c[0]) * k), oy + s * (c[1] + (y - c[1]) * k)])).join('')
        photo.current.style.clipPath = `path("${d}")`
      }
    }

    /* 2. hairs */
    const m = mouse.current
    const fade = 1 - smooth(p, 0.075, 0.14)
    if (fade > 0) {
      ctx.save()
      ctx.translate(ox, oy); ctx.scale(s, s)
      if (m.on && t > DONE - 0.2) {
        const R = tall ? 190 : 130
        for (const b of brows) comb(b, (m.x - ox) / s, (m.y - oy) / s, m.vx / s, m.vy / s, R)
      }
      /* one automatic pass of the spoolie, so the effect is discovered without a hint */
      const pass = (t - DONE - 0.5) / 1.5
      if (!calm && pass > 0 && pass < 1 && !m.on) {
        const x = mix(1960, 90, pass)
        for (const b of brows) comb(b, x, 640 + Math.sin(pass * 14) * 30, -34, -26, 120)
      }
      brows.forEach((b, i) => {
        settle(b, dt)
        const t0 = START + i * EACH
        for (const q of b) {
          const g = clamp((t - t0 - q.u * EACH * 0.86 - q.r * 0.14) / 0.3)
          if (!g) continue
          ctx.fillStyle = TONES[q.tone]
          ctx.globalAlpha = fade * (q.u < 0.07 ? 0.72 : 0.93)
          drawHair(ctx, q, 1 - (1 - g) ** 3, calm ? 0 : Math.sin(time * 1.1 - q.u * 5 + q.r) * 0.018)
        }
      })
      ctx.restore()
    }
    m.vx *= 0.7; m.vy *= 0.7

    /* 3. the pen follows the front of the drawing */
    if (pen.current) {
      const i = t < START + EACH ? 0 : 1, f = (t - START - i * EACH) / (EACH * 0.86)
      const busy = !calm && f > -0.25 && f < 1.06 && t < DONE + 0.2
      pen.current.style.opacity = busy ? '1' : '0'
      if (busy) {
        const E = i ? LEFT : RIGHT, u = clamp(f), z = (Math.sin(t * 42) + 1) / 2
        const a = sample(E.top, u), b = sample(E.bottom, u)
        const lift = f < 0 ? -f * 380 : 0
        pen.current.style.transform = `translate(${ox + s * mix(b[0], a[0], z)}px,${oy + s * (mix(b[1], a[1], z) + lift)}px) rotate(${152 + z * 5}deg)`
      }
    }
    if (brush.current) {
      const inBand = m.on && m.fine && t > DONE && p < 0.04 && m.y > oy + s * 440 && m.y < oy + s * 850 && m.x > ox + s * 60 && m.x < ox + s * 1980
      brush.current.style.opacity = inBand ? '1' : '0'
      brush.current.style.transform = `translate(${m.x}px,${m.y}px) rotate(${26 + clamp(m.vx, -30, 30) * 0.7}deg)`
      root.current?.classList.toggle('is-brushing', inBand)
    }
    /* 4. the name gains weight as the brows fill in */
    if (title.current) title.current.style.fontWeight = String(Math.round(mix(100, 330, smooth(t, START, DONE))))
  })

  const move = (ev: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect(), m = mouse.current
    const x = ev.clientX - r.left, y = ev.clientY - r.top
    if (m.on) { m.vx = mix(m.vx, x - m.x, 0.6); m.vy = mix(m.vy, y - m.y, 0.6) }
    m.x = x; m.y = y; m.on = true; m.fine = ev.pointerType === 'mouse'
  }

  return (
    <section data-tone="0.968,0.96" className={`hero ${calm ? 'hero--calm' : ''}`} ref={root} id="top" onPointerMove={move} onPointerLeave={() => { mouse.current.on = false }}>
      <div className="hero__stage">
        <div className="hero__photo" ref={photo}>
          <img ref={img} src={asset('images/hero.webp')} srcSet={`${asset('images/hero-1200.webp')} 1200w, ${asset('images/hero.webp')} 2048w`} sizes="(max-width: 700px) 1200px, 100vw" alt="תקריב של גבות מעוצבות אחרי טיפול אצל ירין" width={2048} height={1420} fetchPriority="high" />
          <div className="hero__shade" />
        </div>
        <canvas ref={canvas} className="hero__canvas" role="img" aria-label="זוג גבות שמצויר שערה אחר שערה" />

        <motion.div className="hero__copy" style={calm ? undefined : { opacity: copyO, y: copyY }}>
          <h1 ref={title}>
            <span className="hero__name">{studio.name}</span>
            <span className="hero__what">{studio.tagline}</span>
          </h1>
          <p>הקו שמחזיק את כל הפנים, מצויר שערה אחר שערה.</p>
          <div className="hero__cta">
            <ShinyButton href={waLink('היי ירין, אשמח לקבוע תור')}>קביעת תור</ShinyButton>
            <ShinyButton variant="light" href="#prices">למחירון</ShinyButton>
          </div>
        </motion.div>

        {!calm && (
          <motion.p className="hero__end" style={{ opacity: endO, y: endY }}>
            הגבות שציירנו עכשיו<br /><b>הן הגבות שלה.</b>
          </motion.p>
        )}
        <div className="hero__pen" ref={pen}><Pen /></div>
        <div className="hero__brush" ref={brush}><Spoolie /></div>
      </div>
    </section>
  )
}
