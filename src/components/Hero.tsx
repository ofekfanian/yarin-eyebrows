import { useMemo, useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { PHOTO, TONES, clamp, comb, drawHair, makeHairs, mix, outline, pathOf, sample, settle, smooth, type Hair, type Pt } from '../lib/brow'
import { useCalm, useCanvas } from '../lib/hooks'
import { studio } from '../content'
import { asset } from '../lib/asset'
import { Letters } from './Logo'
import { Pen, Spoolie } from './Tools'
import { ShinyButton } from './ui/shiny-button'

const LEFT = PHOTO.left, RIGHT = PHOTO.right
const HEAD = RIGHT.bottom[0][0]
/* everything below is measured from the brows themselves: tail to tail, the point between them, their height */
const x0 = LEFT.top[12][0], x9 = RIGHT.top[12][0], SPAN = x9 - x0
const BROW_Y = (sample(RIGHT.top, 0.5)[1] + sample(RIGHT.bottom, 0.5)[1]) / 2 + SPAN * 0.012
const ONE = (HEAD + x9) / 2

const START = 0.1, EACH = 1.45, DONE = START + EACH + 0.2
/* the part of the photo that holds the drawn brow, with room for its hairs */
const BOX = { x: HEAD - 70, y: 520, w: x9 - HEAD + 130, h: 250 }
const OUT = [RIGHT].map((e) => {
  const p = outline(e)
  const c: Pt = [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length]
  /* the window starts as the brow outline and relaxes into an ellipse while it grows */
  const n = p.length
  const o = p.map((_, i): Pt => {
    const th = Math.PI + (i / n) * Math.PI * 2
    return [c[0] + Math.cos(th) * SPAN * 0.222, c[1] + Math.sin(th) * SPAN * 0.108]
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
  const mouse = useRef({ x: 0, y: 0, vx: 0, vy: 0, on: false, fine: false })

  const name = useRef<HTMLSpanElement>(null), copy = useRef<HTMLDivElement>(null)
  /* two layers: a faint soft bed, and many fine hairs that thin out toward the head */
  const brows = useMemo<Hair[][]>(() => {
    const soft = (h: Hair) => h.u > 0.2 || h.r < 0.16 + h.u * 4.2
    return [
      makeHairs(RIGHT, 620, 5).filter(soft).map((h) => ({ ...h, w: h.w * 2.1 })),
      makeHairs(RIGHT, 1500, 11).filter(soft).map((h) => ({ ...h, w: h.w * mix(0.5, 0.78, smooth(h.u, 0, 0.22)) })),
    ]
  }, [])

  /* hairs that finished growing are kept as one picture, so later frames copy it instead of drawing 2,000 hairs */
  const kept = useRef({ pic: null as HTMLCanvasElement | null, k: 0, has: new Set<Hair>(), p: -1 })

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
    /* the brow rests above the letters, a quarter wider than they are */
    const n = name.current!, c = copy.current!, nameW = n.offsetWidth, nameTop = c.offsetTop + n.offsetTop
    const s0 = (nameW * 1.24) / (x9 - HEAD)
    const s1 = tall ? Math.max((h / PHOTO.h) * 1.02, w / (SPAN * 0.49)) : Math.max(w / PHOTO.w, h / PHOTO.h)
    const s = s0 * Math.pow(s1 / s0, e)
    const y0 = nameTop - nameW * 0.085 - 719 * s0
    const x1 = tall ? w / 2 - ONE * s1 : (w - PHOTO.w * s1) / 2
    const y1 = clamp(h * 0.46 - PHOTO.eyes * s1, h - PHOTO.h * s1, 0)
    const ox = mix(w / 2 - ONE * s0, x1, e), mid = mix(y0, y1, e), oy = Math.max(mid, mix(mid, h - PHOTO.h * s, smooth(e, 0.05, 0.4)))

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
    let stirred = false
    if (fade > 0) {
      ctx.save()
      ctx.translate(ox, oy); ctx.scale(s, s)
      if (m.on && t > DONE - 0.2) {
        const R = SPAN * (tall ? 0.108 : 0.074)
        for (const b of brows) comb(b, (m.x - ox) / s, (m.y - oy) / s, m.vx / s, m.vy / s, R)
      }
      /* one automatic pass of the spoolie, so the effect is discovered without a hint */
      const pass = (t - DONE - 0.5) / 1.5
      if (!calm && pass > 0 && pass < 1 && !m.on && matchMedia('(hover: hover)').matches) {
        const x = mix(x9 + 50, HEAD - 60, pass)
        for (const b of brows) comb(b, x, BROW_Y + Math.sin(pass * 14) * 24, -28, -21, SPAN * 0.068)
      }
      brows.forEach((b) => settle(b, dt))
      stirred = brows.some((b) => b.some((q) => q.a !== 0 || q.va !== 0))
      const keep = kept.current, k = s0 * Math.min(devicePixelRatio || 1, 2)
      if (!keep.pic || keep.k !== k) {
        keep.pic = document.createElement('canvas'); keep.pic.width = Math.ceil(BOX.w * k); keep.pic.height = Math.ceil(BOX.h * k); keep.k = k; keep.has.clear()
      }
      const pic = keep.pic.getContext('2d')!
      const paint = (to: CanvasRenderingContext2D, q: Hair, i: number, g: number, a: number) => {
        to.fillStyle = TONES[q.tone]; to.globalAlpha = a * (i ? (q.u < 0.1 ? 0.8 : 0.95) : 0.15)
        drawHair(to, q, 1 - (1 - g) ** 3)
      }
      pic.setTransform(k, 0, 0, k, -BOX.x * k, -BOX.y * k)
      brows.forEach((b, i) => {
        for (const q of b) {
          if (!stirred && keep.has.has(q)) continue
          const g = clamp((t - START - q.u * EACH * 0.86 - q.r * 0.14) / 0.3)
          if (!g) continue
          if (g === 1 && !stirred) { paint(pic, q, i, 1, 1); keep.has.add(q) } else paint(ctx, q, i, g, fade)
        }
      })
      if (!stirred) { ctx.globalAlpha = fade; ctx.drawImage(keep.pic, BOX.x, BOX.y, BOX.w, BOX.h) }
      ctx.restore()
    }
    m.vx *= 0.7; m.vy *= 0.7

    /* 3. the pen follows the front of the drawing */
    if (pen.current) {
      const f = (t - START) / (EACH * 0.86)
      const busy = !calm && f > -0.25 && f < 1.06 && t < DONE + 0.2
      pen.current.style.opacity = busy ? '1' : '0'
      if (busy) {
        const E = RIGHT, u = clamp(f), z = (Math.sin(t * 42) + 1) / 2
        const a = sample(E.top, u), b = sample(E.bottom, u)
        const lift = f < 0 ? -f * 380 : 0
        pen.current.style.transform = `translate(${ox + s * mix(b[0], a[0], z)}px,${oy + s * (mix(b[1], a[1], z) + lift)}px) rotate(${152 + z * 5}deg)`
      }
    }
    if (brush.current) {
      const inBand = m.on && m.fine && t > DONE && p < 0.04 && Math.abs(m.y - oy - s * BROW_Y) < s * SPAN * 0.12 && m.x > ox + s * (HEAD - 60) && m.x < ox + s * (x9 + 50)
      brush.current.style.opacity = inBand ? '1' : '0'
      brush.current.style.transform = `translate(${m.x}px,${m.y}px) rotate(${26 + clamp(m.vx, -30, 30) * 0.7}deg)`
      root.current?.classList.toggle('is-brushing', inBand)
    }
    /* rest until the next scroll or touch, once the brow is drawn and combed */
    const same = kept.current.p === p; kept.current.p = p
    return same && !stirred && t > DONE + 2.1 && Math.abs(m.vx) + Math.abs(m.vy) < 0.05 ? Infinity : 0
  }, { wakeOn: scrollYProgress, pointer: true })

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
          <img ref={img} src={asset('images/hero.webp')} srcSet={`${asset('images/hero-1200.webp')} 1200w, ${asset('images/hero.webp')} 1940w`} sizes="(max-width: 700px) 1200px, 100vw" alt="תקריב של גבות מעוצבות אחרי טיפול אצל ירין" width={1940} height={1440} fetchPriority="low" />
          <div className="hero__shade" />
        </div>
        <canvas ref={canvas} className="hero__canvas" role="img" aria-label="גבה שמצוירת שערה אחר שערה" />

        <motion.div ref={copy} className="hero__copy" style={calm ? undefined : { opacity: copyO, y: copyY }}>
          <h1>
            <span className="hero__name" ref={name}><Letters /></span>
            <span className="hero__what">{studio.fullName}, {studio.tagline}</span>
          </h1>
          <p>הקו שמחזיק את כל הפנים, מצויר שערה אחר שערה.</p>
          <div className="hero__cta">
            <ShinyButton variant="light" href="#prices">למחירון</ShinyButton>
          </div>
        </motion.div>

        {!calm && (
          <motion.p className="hero__end" style={{ opacity: endO, y: endY }}>
            הגבה שציירנו עכשיו<br /><b>היא הגבה שלה.</b>
          </motion.p>
        )}
        <div className="hero__pen" ref={pen}><Pen /></div>
        <div className="hero__brush" ref={brush}><Spoolie /></div>
      </div>
    </section>
  )
}
