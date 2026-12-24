import { useMemo, useRef } from 'react'
import { clamp, drawHair, makeHairs, mapEdges, mix, outline, paramBrow, rng, sample, smooth, type Edges, type Pt } from '../lib/brow'
import { useCalm, useCanvas } from '../lib/hooks'
import { live as tone } from '../lib/tone'
import { Pen } from './Tools'

/* דף תרגול: שתים־עשרה גבות. הראשונה מהוססת, האחרונה מדויקת. */
const COUNT = 12, START = 0.5, GAP = 0.5, DRAW = 1
const GOOD = { arch: 0.115, thick: 0.16, drop: 0.14, peak: 0.6 }
const place = (e: Edges) => mapEdges(e, ([x, y]): Pt => [50 - x * 100, y * 100 + 4])

export function PracticeSheet() {
  const { calm } = useCalm()
  const canvas = useRef<HTMLCanvasElement>(null), pen = useRef<HTMLDivElement>(null)
  /* when each brow started; hovering a finished one draws it again */
  const from = useRef(Array.from({ length: COUNT }, (_, i) => START + i * GAP))
  const clock = useRef(0), grid = useRef({ cols: 4, cw: 1, ch: 1 })

  const brows = useMemo(() => {
    const r = rng(12)
    return Array.from({ length: COUNT }, (_, i) => {
      const miss = Math.pow(1 - i / (COUNT - 1), 1.2), d = () => (r() - 0.5) * 2 * miss, seed = r() * 6
      const raw = paramBrow({ arch: GOOD.arch + d() * 0.1, thick: GOOD.thick + d() * 0.06, drop: GOOD.drop + d() * 0.14, peak: clamp(GOOD.peak + d() * 0.2, 0.35, 0.8) })
      const shaky = mapEdges(raw, ([x, y]): Pt => [x, y + Math.sin(x * 11 + seed) * 0.032 * miss])
      const e = place(shaky)
      return { e, miss, hairs: makeHairs(e, Math.round(mix(74, 230, 1 - miss)), 40 + i).map((h) => ({ ...h, w: h.w * 2 })) }
    })
  }, [])
  const ideal = useMemo(() => outline(place(paramBrow(GOOD))), [])

  useCanvas(canvas, (ctx, w, h, t) => {
    clock.current = t
    const cols = w < 520 ? 3 : 4, rows = COUNT / cols, cw = w / cols, ch = h / rows, s = Math.min(cw / 128, ch / 74)
    grid.current = { cols, cw, ch }
    let busy = -1
    for (let i = 0; i < COUNT; i++) {
      /* right to left, like the page */
      const cx = w - ((i % cols) + 0.5) * cw, cy = (Math.floor(i / cols) + 0.5) * ch
      const b = brows[i], k = calm ? 9 : t - from.current[i]
      ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s)
      ctx.strokeStyle = tone.accent; ctx.lineWidth = 0.7; ctx.globalAlpha = 0.42; ctx.setLineDash([2.4, 2.8])
      ctx.beginPath(); ideal.forEach((q, n) => (n ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.stroke(); ctx.setLineDash([])
      ctx.globalAlpha = 0.95; ctx.fillStyle = tone.accent
      ctx.font = `500 ${Math.max(8, 12.5 / s)}px "Noto Sans Hebrew Variable", sans-serif`; ctx.textAlign = 'right'
      ctx.fillText(String(i + 1), 56, -21)
      if (k > 0) {
        for (const q of b.hairs) {
          const g = clamp((k - q.u * DRAW * 0.8) / 0.24)
          if (!g) continue
          ctx.fillStyle = tone.hair[q.tone]; ctx.globalAlpha = mix(0.92, 0.66, b.miss)
          drawHair(ctx, q, 1 - (1 - g) ** 3, q.wild * 0.75 * b.miss, 1 + q.r * 0.4 * b.miss)
        }
        if (k < DRAW) busy = i
      }
      ctx.restore()
      if (busy === i && pen.current) {
        const u = clamp(k / (DRAW * 0.85)), z = (Math.sin(t * 44) + 1) / 2, a = sample(b.e.top, u), c = sample(b.e.bottom, u)
        pen.current.style.transform = `translate(${cx + s * mix(c[0], a[0], z)}px,${cy + s * mix(c[1], a[1], z)}px) rotate(${150 + z * 5}deg)`
      }
    }
    if (pen.current) pen.current.style.opacity = busy >= 0 && !calm ? String(smooth(t, 0.3, 0.6)) : '0'
    return calm || (busy < 0 && from.current.every((f) => t > f + DRAW + 0.3)) ? Infinity : 0
  }, { pointer: true })

  const again = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect(), { cols, cw, ch } = grid.current
    const i = Math.floor((e.clientY - r.top) / ch) * cols + Math.floor((r.right - e.clientX) / cw)
    const t = clock.current
    if (calm || i < 0 || i >= COUNT || t < START + COUNT * GAP + DRAW || t - from.current[i] < DRAW + 0.6) return
    from.current[i] = t
  }
  return (
    <div className="sheet" onPointerMove={again} onPointerDown={again}>
      <canvas ref={canvas} role="img" aria-label="דף תרגול עם שתים־עשרה גבות מצוירות, כל אחת מדויקת מהקודמת" />
      <div className="sheet__pen" ref={pen}><Pen /></div>
    </div>
  )
}
