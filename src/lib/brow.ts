/* מנוע הגבות: גבה היא שדה של שערות בין קו עליון לקו תחתון. */

export type Pt = [number, number]
/** Matching samples of the upper and lower outline, from the head of the brow to its tail. */
export interface Edges { top: Pt[]; bottom: Pt[] }

export interface Hair {
  u: number; v: number
  x: number; y: number
  ang: number; len: number; bend: number; w: number
  tone: number; r: number
  /** live physics: angle offset and angular velocity */
  a: number; va: number
  wild: number; late: boolean
}

export const TONES = ['#250b12', '#2f1018', '#3b1620', '#4a1f2b']

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const smooth = (x: number, a: number, b: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
export const mix = (a: number, b: number, t: number) => a + (b - a) * t

export function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function sample(p: Pt[], u: number): Pt {
  const n = p.length - 1, f = clamp(u) * n, i = Math.min(n - 1, Math.floor(f)), t = f - i
  const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(n, i + 2)]
  const cr = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)
  return [cr(0), cr(1)]
}

export const widthOf = (e: Edges) => Math.abs(e.top[e.top.length - 1][0] - e.bottom[0][0])

/** Growth angle in radians for a root at (u along, v up). Hairs stand at the head and lie down toward the tail. */
function growth(e: Edges, u: number, v: number) {
  const mid = (q: number): Pt => { const t = sample(e.top, q), b = sample(e.bottom, q); return [(t[0] + b[0]) / 2, (t[1] + b[1]) / 2] }
  const p = mid(clamp(u - 0.12)), q = mid(clamp(u + 0.12))
  const tan = Math.atan2(q[1] - p[1], q[0] - p[0])
  const dir = q[0] >= p[0] ? 1 : -1
  const lift = u < 0.3 ? mix(84, 48, smooth(u, 0, 0.3)) : mix(48, 13, smooth(u, 0.3, 1))
  const laid = lift * (1 - 0.42 * v * smooth(u, 0.15, 0.6))
  return { ang: tan - dir * (laid * Math.PI) / 180, dir }
}

/** `tight`: every hair ends inside the outline, for drawings where the line itself is visible. */
export function makeHairs(e: Edges, count: number, seed = 7, tight = false): Hair[] {
  const r = rng(seed), W = widthOf(e), out: Hair[] = []
  for (let i = 0; i < count; i++) {
    const u = clamp(((i + r()) / count) * 1.0, 0.004, 0.992)
    if (u < 0.05 && r() < 0.3) continue
    const v = Math.pow(r(), 0.9) * (tight ? 0.94 : 0.97) - (tight ? 0.05 : 0.09) // roots start a touch below the line, because hairs are thinnest at the root
    const t = sample(e.top, u), b = sample(e.bottom, u)
    const x = mix(b[0], t[0], v), y = mix(b[1], t[1], v)
    const { ang, dir } = growth(e, u, v)
    const H = Math.max(b[1] - t[1], W * 0.012)
    const j = (r() - 0.5) * 0.13
    const a = ang + j
    const rise = Math.max(0.18, Math.abs(Math.sin(a)))
    let len = W * (0.155 - 0.06 * u) * (0.74 + 0.46 * r())
    len = Math.min(len, ((1 - v) * H + (tight ? 0 : H * 0.14 + W * 0.006)) / rise)
    len = Math.min(len, (1 - u) * W * 0.95 + (tight ? 0.004 : W * 0.03))
    len = Math.max(len, W * (tight ? 0.012 : 0.022))
    out.push({
      u, v, x, y, ang: a, len, bend: dir * (0.07 + 0.09 * r()) * (1 - 0.4 * u),
      w: W * 0.0044 * (0.62 + 0.62 * r()) * (1 - 0.35 * u) * (u < 0.08 ? 0.75 : 1),
      tone: Math.floor(r() * TONES.length), r: r(), a: 0, va: 0,
      wild: (r() - 0.5) * 2, late: r() < 0.36,
    })
  }
  return out
}

/** Control points of one hair: root, two belly points, tip. It is thin at both ends, like a real hair. */
function shape(h: Hair, grow: number, off: number, lenK: number) {
  const a = h.ang + h.a + off, L = h.len * grow * lenK
  const c = Math.cos(a), s = Math.sin(a), k = -h.bend * L, w = h.w
  const mx = h.x + c * L * 0.42 - s * k, my = h.y + s * L * 0.42 + c * k
  return [mx - s * w, my + c * w, h.x + c * L, h.y + s * L, mx + s * w, my - c * w]
}

export function drawHair(ctx: CanvasRenderingContext2D, h: Hair, grow = 1, off = 0, lenK = 1) {
  if (grow <= 0.01) return
  const q = shape(h, grow, off, lenK)
  ctx.beginPath()
  ctx.moveTo(h.x, h.y)
  ctx.quadraticCurveTo(q[0], q[1], q[2], q[3])
  ctx.quadraticCurveTo(q[4], q[5], h.x, h.y)
  ctx.fill()
}

export function hairPath(h: Hair) {
  const q = shape(h, 1, 0, 1).map((v) => v.toFixed(1))
  return `M${h.x.toFixed(1)} ${h.y.toFixed(1)}Q${q[0]} ${q[1]} ${q[2]} ${q[3]}Q${q[4]} ${q[5]} ${h.x.toFixed(1)} ${h.y.toFixed(1)}Z`
}

/** Push hairs near (x,y) toward the direction of travel, like a spoolie. */
export function comb(hairs: Hair[], x: number, y: number, vx: number, vy: number, R: number) {
  const sp = Math.hypot(vx, vy)
  if (sp < 0.01) return
  const dir = Math.atan2(vy, vx), force = Math.min(1, sp / (R * 0.12))
  for (const h of hairs) {
    const dx = h.x + Math.cos(h.ang) * h.len * 0.5 - x, dy = h.y + Math.sin(h.ang) * h.len * 0.5 - y
    const d = dx * dx + dy * dy
    if (d > R * R) continue
    let diff = dir - (h.ang + h.a)
    diff = Math.atan2(Math.sin(diff), Math.cos(diff))
    h.va += diff * force * (1 - d / (R * R)) * 7
  }
}

export function settle(hairs: Hair[], dt: number) {
  const d = Math.min(dt, 0.033)
  for (const h of hairs) {
    if (h.a === 0 && h.va === 0) continue
    h.va += (-h.a * 46 - h.va * 5.2) * d
    h.a = clamp(h.a + h.va * d, -1.25, 1.25)
    if (Math.abs(h.a) < 0.0006 && Math.abs(h.va) < 0.004) h.a = h.va = 0
  }
}

export function outline(e: Edges, n = 26): Pt[] {
  const a: Pt[] = [], b: Pt[] = []
  for (let i = 0; i <= n; i++) { a.push(sample(e.top, i / n)); b.push(sample(e.bottom, 1 - i / n)) }
  return a.concat(b)
}

export function pathOf(p: Pt[], f: (q: Pt) => Pt = (q) => q) {
  let d = ''
  for (let i = 0; i < p.length; i++) { const q = f(p[i]); d += (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1) }
  return d + 'Z'
}

/** Parametric brow, unit width, head at x=0 and tail at x=1. */
export function paramBrow(p: { arch: number; thick: number; drop: number; peak: number }): Edges {
  const top: Pt[] = [], bottom: Pt[] = []
  for (let i = 0; i <= 12; i++) {
    const x = i / 12
    const up = x < p.peak ? smooth(x, -0.15, p.peak) : 1 - smooth(x, p.peak, 1.25)
    const c = -p.arch * up + (x > p.peak ? p.drop * Math.pow((x - p.peak) / (1 - p.peak), 1.5) : 0)
    const th = p.thick * (x < 0.12 ? mix(0.86, 1, x / 0.12) : x < p.peak ? 1 : mix(1, 0.05, Math.pow((x - p.peak) / (1 - p.peak), 1.15)))
    top.push([x + (i === 0 ? 0.02 : 0), c - th * 0.52]); bottom.push([x, c + th * 0.48])
  }
  return { top, bottom }
}

export const mapEdges = (e: Edges, f: (p: Pt) => Pt): Edges => ({ top: e.top.map(f), bottom: e.bottom.map(f) })

/* הקווים האמיתיים של הגבות בתמונת הפתיח (hero.webp), בפיקסלים של התמונה. מחליפים תמונה? משרטטים מחדש רק כאן. */
export const PHOTO = {
  w: 1940, h: 1440, eyes: 760,
  left: {
    top: [[848, 596], [811, 582], [762, 582], [714, 579], [665, 574], [617, 570], [575, 570], [534, 572], [492, 585], [450, 606], [413, 635], [381, 662], [351, 693]],
    bottom: [[848, 707], [818, 715], [776, 709], [728, 698], [679, 690], [631, 683], [582, 680], [534, 676], [492, 678], [450, 678], [416, 679], [385, 685], [351, 696]],
  } as Edges,
  right: {
    top: [[1088, 610], [1109, 593], [1150, 585], [1199, 579], [1254, 575], [1310, 571], [1365, 568], [1420, 568], [1476, 572], [1531, 585], [1587, 613], [1635, 649], [1682, 690]],
    bottom: [[1070, 700], [1102, 719], [1143, 718], [1192, 707], [1247, 693], [1303, 683], [1358, 675], [1414, 667], [1469, 662], [1524, 661], [1580, 671], [1632, 683], [1682, 693]],
  } as Edges,
}

/* צורת הגבה של שאר הציורים באתר */
export const LEFT: Edges = {
  top: [[922, 606], [880, 574], [831, 571], [757, 569], [683, 562], [609, 556], [535, 550], [461, 550], [387, 556], [313, 582], [239, 628], [183, 690], [142, 736]],
  bottom: [[905, 745], [868, 752], [820, 750], [750, 737], [680, 721], [609, 706], [535, 694], [461, 692], [387, 690], [313, 695], [239, 712], [186, 729], [142, 740]],
}

/* גבה "לפי הספר": ראש, קשת וזנב בדיוק על קווי המיפוי. ראש מימין, זנב משמאל. */
export const IDEAL: Edges = {
  top: [[848, 604], [811, 594], [762, 590], [714, 585], [665, 579], [617, 573], [575, 568], [534, 565], [500, 564], [450, 580], [398, 616], [357, 658], [322, 693]],
  bottom: [[848, 706], [818, 712], [776, 707], [728, 697], [679, 687], [631, 678], [582, 671], [534, 665], [492, 662], [450, 662], [405, 668], [360, 682], [322, 696]],
}
