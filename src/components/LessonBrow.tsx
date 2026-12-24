import { useMemo, useRef } from 'react'
import { LEFT, clamp, drawHair, makeHairs, mapEdges, mix, outline, sample, smooth, type Pt } from '../lib/brow'
import { useCalm, useCanvas } from '../lib/hooks'
import { live as tone } from '../lib/tone'

const E = mapEdges(LEFT, ([x, y]): Pt => [(x - 142) * 1.06 + 90, (y - 550) * 1.16 + 120])
const DOTS = [sample(E.top, 0), sample(E.top, 0.62), sample(E.top, 1)]

/** One brow that matures with the syllabus: sparse and unruly at the first lesson, full at the last. */
export function LessonBrow({ step, total, label }: { step: number; total: number; label: string }) {
  const { calm } = useCalm()
  const canvas = useRef<HTMLCanvasElement>(null), p = useRef(0)
  const hairs = useMemo(() => makeHairs(E, 860, 19, true), []), line = useMemo(() => outline(E), [])

  useCanvas(canvas, (ctx, w, h, t, dt) => {
    const to = (step + 1) / total
    p.current += (to - p.current) * (calm ? 1 : 1 - Math.exp(-dt * 3.2))
    const v = p.current, s = Math.min(w / 1000, h / 430)
    ctx.save(); ctx.translate((w - 1000 * s) / 2, (h - 430 * s) / 2); ctx.scale(s, s)
    ctx.strokeStyle = ctx.fillStyle = tone.accent
    ctx.globalAlpha = mix(0.95, 0.25, smooth(v, 0.4, 1)); ctx.lineWidth = 2.2; ctx.setLineDash([9, 9]); ctx.lineDashOffset = calm ? 0 : -t * 10
    ctx.beginPath(); line.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.stroke(); ctx.setLineDash([])
    ctx.globalAlpha = 1 - smooth(v, 0.55, 0.9)
    for (const q of DOTS) { ctx.beginPath(); ctx.arc(q[0], q[1], 8, 0, 7); ctx.fill() }
    /* the first lesson is almost only the map */
    const full = smooth(v, 0.1, 0.98)
    for (const q of hairs) {
      const g = clamp((full * 1.12 - q.r) * 9)
      if (!g) continue
      ctx.fillStyle = tone.hair[q.tone]; ctx.globalAlpha = mix(0.6, 0.95, v)
      drawHair(ctx, q, g, q.wild * 0.7 * (1 - smooth(v, 0.2, 0.85)) + (calm ? 0 : Math.sin(t * 1.1 - q.u * 5) * 0.015), 1)
    }
    ctx.restore()
  })
  return <canvas ref={canvas} role="img" aria-label={label} />
}
