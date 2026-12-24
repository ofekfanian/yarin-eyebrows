import { useMemo, useRef } from 'react'
import { motion, useInView } from 'motion/react'
import { PHOTO, hairPath, makeHairs, mapEdges, outline, pathOf, type Pt } from '../lib/brow'

/* האותיות YF בסריף קלאסי, ברוח הלוגו המקורי של ירין. הצורות נלקחו מהגופן Lustria (רישיון OFL). */
export const YF = { w: 637, h: 352 }
const LETTERS = 'M351.5 -351.5Q358.5 -351.5 358.5 -345.5Q358.5 -339.5 353 -338.5L338.5 -337Q322 -335.5 310 -317L212.5 -161Q206.5 -150.5 205.5 -137.5V-33Q205.5 -24 212 -18.8Q218.5 -13.5 228 -12.5L242.5 -11.5Q248.5 -11.5 248.5 -5Q248.5 -2 246.2 0Q244 2 241.5 2L185 0L135 2Q128 2 128 -4.2Q128 -10.5 133.5 -11.5L142 -12.5Q162.5 -15 162.5 -33V-130.5Q162.5 -140 158 -148L49 -317Q37 -335.5 20 -337L5.5 -338.5Q0 -339.5 0 -345.5Q0 -351.5 7 -351.5L66.5 -350L119.5 -351Q127 -351 127 -344.5Q127 -338 121 -337.5L111.5 -336.5Q102.5 -335.5 99.8 -329Q97 -322.5 101 -317L188 -174Q190 -170.5 192.5 -170.5Q195 -170.5 197 -173L282.5 -317Q286.5 -322.5 283.8 -328.8Q281 -335 272 -336.5L262.5 -337.5Q255.5 -338.5 256.5 -344.8Q257.5 -351 264 -351L303 -350Z M637 -284Q638 -275 629.8 -275Q621.5 -275 619 -283Q611.5 -307 596.5 -317Q581.5 -327 555 -327H481.5Q470.5 -327 463.8 -320.8Q457 -314.5 457 -303.5V-193.5Q457 -187 463.5 -187H551.5Q558 -187 562.2 -190.2Q566.5 -193.5 567.8 -197Q569 -200.5 571.5 -208L573.5 -214.5Q575 -220 580 -220Q587 -220 587 -213.5L585 -170.5L587 -129Q587 -122 580.8 -122Q574.5 -122 573.5 -128L572 -137Q570 -150 565.8 -156.5Q561.5 -163 551.5 -163H463Q457 -163 457 -156V-33Q457 -14.5 479 -12.5L494 -11.5Q500 -11.5 500 -5.5Q500 2 492.5 2L435 0L378.5 2Q371.5 2 371.5 -4.8Q371.5 -11.5 377 -11.5L391.5 -12.5Q401.5 -13.5 408 -18.8Q414.5 -24 414.5 -33V-317Q414.5 -335 391.5 -337L377 -338.5Q371.5 -338.5 371.5 -345.2Q371.5 -352 378.5 -352L435 -350H607.5Q617 -350 623 -344.2Q629 -338.5 630 -330Z'

/** Only the letters. They surface from one side to the other, like ink. */
export function Letters({ className = '' }: { className?: string }) {
  return <svg className={`yf ${className}`} viewBox={`0 ${-YF.h} ${YF.w} ${YF.h}`} aria-hidden="true"><path d={LETTERS} /></svg>
}

/* the brow of the opening photo, laid above the letters */
const SPAN = YF.w * 1.24, k = SPAN / 612
const above = mapEdges(PHOTO.right, ([x, y]): Pt => [(x - 1070) * k - (SPAN - YF.w) / 2, (y - 719) * k - YF.h - 34])
const SOLID = pathOf(outline(above)) + makeHairs(above, 150, 9).map((h) => hairPath({ ...h, w: h.w * 3 })).join('')

/** The whole mark: one brow above YF. `small` is a sturdier drawing for the menu. */
export function Logo({ small }: { small?: boolean }) {
  const ref = useRef<SVGSVGElement>(null), seen = useInView(ref, { once: true, margin: '-12% 0px' })
  const slices = useMemo(() => {
    if (small) return []
    const out: string[] = Array(26).fill('')
    for (const h of makeHairs(above, 1100, 11).filter((q) => q.u > 0.2 || q.r < 0.16 + q.u * 4.2)) out[Math.min(25, Math.floor(h.u * 26))] += hairPath({ ...h, w: h.w * 0.8 })
    return out
  }, [small])
  const x = -(SPAN - YF.w) / 2 - 8, y = -YF.h - 34 - 160 * k
  return (
    <svg ref={ref} className="logo-mark" viewBox={`${x} ${y} ${SPAN + 16} ${-y}`} aria-hidden="true">
      {small ? <path d={SOLID} /> : slices.map((d, i) => <motion.path key={i} d={d} initial={{ opacity: 0 }} animate={{ opacity: seen ? 1 : 0 }} transition={{ duration: 0.3, delay: 0.1 + i * 0.05 }} />)}
      <motion.path d={LETTERS} initial={small ? false : { opacity: 0 }} animate={{ opacity: small || seen ? 1 : 0 }} transition={{ duration: 1, delay: 1.1 }} />
    </svg>
  )
}
