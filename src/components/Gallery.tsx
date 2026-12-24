import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useInView, useMotionTemplate, useMotionValue, useScroll, useTransform } from 'motion/react'
import { works, type Work } from '../content'
import { asset } from '../lib/asset'
import { useCalm } from '../lib/hooks'
import { Heading } from './Bits'

const pic = (id: string, side: string) => ({ src: asset(`images/${id}-${side}.webp`), srcSet: `${asset(`images/${id}-${side}-800.webp`)} 900w, ${asset(`images/${id}-${side}.webp`)} 1600w` })

function Compare({ w }: { w: Work }) {
  const { calm } = useCalm()
  const box = useRef<HTMLDivElement>(null), range = useRef<HTMLInputElement>(null)
  const x = useMotionValue(50)
  const clip = useMotionTemplate`inset(0 ${useTransform(x, (v) => 100 - v)}% 0 0)`, left = useMotionTemplate`${x}%`
  const seen = useInView(box, { once: true, margin: '-25% 0px' })
  const drag = useRef(false)
  /* opening sweep: before → after → middle */
  useEffect(() => {
    if (!seen || calm) return
    const c = animate(x, [4, 96, 50], { duration: 2.6, times: [0, 0.58, 1], ease: 'easeInOut' })
    const stop = () => c.stop()
    const el = box.current
    el?.addEventListener('pointerdown', stop)
    return () => { stop(); el?.removeEventListener('pointerdown', stop) }
  }, [seen, calm, x])
  const to = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect(), v = Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100))
    x.set(v); if (range.current) range.current.value = String(v)
  }
  const pos = { '--focus': w.focus, '--focus-desk': w.desk ?? '50% 50%' } as React.CSSProperties
  return (
    <motion.div className="compare" ref={box} style={pos} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}
      onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); to(e) }}
      onPointerMove={(e) => { if (drag.current) to(e) }} onPointerUp={() => { drag.current = false }} onPointerCancel={() => { drag.current = false }}>
      <img {...pic(w.id, 'before')} sizes="(max-width: 700px) 900px, 92vw" alt={`לפני: ${w.title}`} decoding="async" draggable={false} />
      <motion.img {...pic(w.id, 'after')} sizes="(max-width: 700px) 900px, 92vw" alt={`אחרי: ${w.title}`} decoding="async" draggable={false} style={{ clipPath: clip }} />
      <span className="compare__tag compare__tag--a">אחרי</span><span className="compare__tag compare__tag--b">לפני</span>
      <motion.div className="compare__line" style={{ left }}>
        <span className="compare__grip"><svg viewBox="0 0 40 24" aria-hidden="true"><path d="M13 5 L5 12 L13 19 M27 5 L35 12 L27 19" /></svg></span>
      </motion.div>
      <input ref={range} className="compare__range" dir="ltr" type="range" min={0} max={100} defaultValue={50} aria-label="הזזת קו ההשוואה בין לפני לאחרי" onChange={(e) => x.set(+e.target.value)} />
    </motion.div>
  )
}

export function Gallery() {
  const { calm } = useCalm()
  const [i, setI] = useState(0)
  const w = works[i]
  const strip = useRef<HTMLDivElement>(null), video = useRef<HTMLVideoElement>(null)
  const { scrollYProgress } = useScroll({ target: strip, offset: ['start end', 'end start'] })
  const amp = calm ? 0 : innerWidth < 860 ? 0.16 : 1
  const up = useTransform(() => (90 - 180 * scrollYProgress.get()) * amp), down = useTransform(() => (-30 + 80 * scrollYProgress.get()) * amp)
  const vis = useInView(video, { margin: '-10% 0px' })
  useEffect(() => { const v = video.current; if (!v) return; if (vis && !calm) v.play().catch(() => {}); else v.pause() }, [vis, calm])

  return (
    <section data-tone="0.925,0.915" className="gallery" id="works" aria-labelledby="works-title">
      <Heading id="works-title" title="לפני ואחרי, על לקוחות אמיתיות"><p>גוררים את הקו ורואים מה השתנה.</p></Heading>
      <div className="gallery__stage"><AnimatePresence mode="popLayout" initial={false}><Compare key={w.id} w={w} /></AnimatePresence></div>
      <div className="gallery__bar">
        <p aria-live="polite">{w.title}</p>
        <div className="gallery__thumbs" role="group" aria-label="בחירת עבודה">
          {works.map((q, n) => (
            <button key={q.id} aria-pressed={n === i} aria-label={q.title} onClick={() => setI(n)}>
              <img src={asset(`images/${q.id}-after-800.webp`)} alt="" loading="lazy" decoding="async" />
              {n === i && <motion.span className="gallery__ring" layoutId="ring" transition={{ type: 'spring', stiffness: 320, damping: 30 }} />}
            </button>
          ))}
        </div>
      </div>

      <div className="shots" ref={strip}>
        <motion.figure className="shots__video" style={{ y: down }}>
          <video ref={video} src={asset('video/result.mp4')} poster={asset('images/video-poster.webp')} muted loop playsInline preload="none" aria-label="סרטון קצר של לקוחה אחרי עיצוב גבות" controls={calm} />
        </motion.figure>
        <motion.figure className="shots__tall" style={{ y: up }}><img src={asset('images/spoolie.webp')} alt="סירוק גבות במברשת ורודה בסיום העיצוב" loading="lazy" decoding="async" width={930} height={1152} /></motion.figure>
        <motion.figure className="shots__wide" style={{ y: down }}><img src={asset('images/portrait.webp')} alt="לקוחה בעיניים עצומות עם גבות מעוצבות" loading="lazy" decoding="async" width={1200} height={845} /></motion.figure>
      </div>
    </section>
  )
}
