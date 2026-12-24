import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'
import { microblading, services, waLink, type Service } from '../content'
import { useCalm } from '../lib/hooks'
import { Heading, WaIcon } from './Bits'
import { icons } from './icons'
import { ShinyButton } from './ui/shiny-button'

export function Total({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null), from = useRef(value)
  const { calm } = useCalm()
  useEffect(() => {
    const c = animate(from.current, value, { duration: calm ? 0 : 0.55, ease: 'easeOut', onUpdate: (v) => { from.current = v; if (ref.current) ref.current.textContent = Math.round(v).toLocaleString('he-IL') } })
    return () => c.stop()
  }, [value, calm])
  return <bdi className="total" dir="rtl"><span ref={ref}>{value.toLocaleString('he-IL')}</span> ₪</bdi>
}

function Card({ s, i, on, toggle, deal }: { s: Service; i: number; on: boolean; toggle: () => void; deal: MotionValue<number> }) {
  const { calm } = useCalm()
  const slot = useRef<HTMLLIElement>(null)
  const [from, setFrom] = useState({ x: 0, y: 0 })
  /* where the closed deck sits, relative to this card's own place in the grid */
  useLayoutEffect(() => {
    const el = slot.current!, grid = el.parentElement!
    const measure = () => setFrom({ x: grid.clientWidth / 2 - (el.offsetLeft + el.offsetWidth / 2), y: grid.clientHeight * 0.3 - (el.offsetTop + el.offsetHeight / 2) })
    const ro = new ResizeObserver(measure)
    ro.observe(grid); measure()
    return () => ro.disconnect()
  }, [])
  const a = i * 0.05, k = useTransform(deal, [a, a + 0.62], [1, 0], { clamp: true })
  const x = useTransform(k, (v) => v * from.x), y = useTransform(k, (v) => v * from.y - Math.sin(v * Math.PI) * 46)
  const rotate = useTransform(k, (v) => v * ((i - 3) * 8) )
  const rx = useSpring(useMotionValue(0), { stiffness: 180, damping: 18 }), ry = useSpring(useMotionValue(0), { stiffness: 180, damping: 18 })
  const [hover, setHover] = useState(0)

  const tilt = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (calm || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height
    ry.set((px - 0.5) * 16); rx.set((0.5 - py) * 16)
    e.currentTarget.style.setProperty('--gx', `${px * 100}%`); e.currentTarget.style.setProperty('--gy', `${py * 100}%`)
  }
  const flat = () => { rx.set(0); ry.set(0) }

  return (
    <motion.li ref={slot} className={`card ${i === 0 ? 'card--lead' : ''}`} style={calm ? undefined : { x, y, rotate, zIndex: 10 - i }}>
      <motion.button type="button" aria-pressed={on} className="card__tilt" style={{ rotateX: rx, rotateY: ry }} onPointerMove={tilt} onPointerEnter={() => setHover((h) => h + 1)} onPointerLeave={flat} onClick={() => { flat(); toggle() }} whileTap={{ scale: 0.97 }}>
        <motion.span className="card__flip" animate={{ rotateY: on ? 180 : 0 }} transition={{ type: 'spring', stiffness: 130, damping: 17 }}>
          <span className="card__face">
            <svg className="card__icon" viewBox="0 0 120 120" aria-hidden="true">
              {icons[s.icon].map((m, n) => {
                const at = (hover ? 0 : 0.35) + n * 0.1
                return m.fill
                  ? <motion.path key={`${n}-${hover}`} d={m.d} fill="currentColor" stroke="none" initial={{ opacity: 0 }} whileInView={{ opacity: m.o ?? 1 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: at }} />
                  : <motion.path key={`${n}-${hover}`} d={m.d} strokeWidth={m.w} strokeOpacity={m.o} initial={{ pathLength: 0, opacity: 0 }} whileInView={{ pathLength: 1, opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: at, ease: 'easeInOut', opacity: { duration: 0.01, delay: at } }} />
              })}
            </svg>
            <span className="card__name">{s.name}</span>
            <span className="card__text">{s.text}</span>
            <span className="card__price"><bdi dir="rtl">{s.price} ₪</bdi></span>
            <span className="card__shine" />
          </span>
          <span className="card__face card__face--back" aria-hidden="true">
            <svg viewBox="0 0 60 60"><motion.path d="M14 32 L26 44 L47 17" initial={false} animate={{ pathLength: on ? 1 : 0 }} transition={{ duration: 0.4, delay: on ? 0.25 : 0 }} /></svg>
            <span className="card__name">{s.name}</span>
            <span className="card__text">בתוך הטיפול שלך</span>
            <span className="card__price"><bdi dir="rtl">{s.price} ₪</bdi></span>
          </span>
        </motion.span>
      </motion.button>
    </motion.li>
  )
}

export function Prices({ cart, toggle }: { cart: string[]; toggle: (id: string) => void }) {
  const grid = useRef<HTMLUListElement>(null)
  const { scrollYProgress } = useScroll({ target: grid, offset: ['start 92%', 'start 22%'] })
  const deal = useSpring(scrollYProgress, { stiffness: 120, damping: 24 })
  const all = [...services, microblading]
  const picked = all.filter((s) => cart.includes(s.id))
  const sum = picked.reduce((n, s) => n + s.price, 0)
  const text = `היי ירין, אשמח לקבוע תור ל${picked.map((s) => s.name).join(', ')} (סה״כ ${sum.toLocaleString('he-IL')} ₪)`

  return (
    <section data-tone="0.94,0.93" className="prices" id="prices" aria-labelledby="prices-title">
      <Heading id="prices-title" title="מחירון. בוחרים קלפים, מקבלים טיפול.">
        <p>לחיצה על קלף מוסיפה אותו לטיפול שלך ומחשבת את הסכום.</p>
      </Heading>
      <ul className="deck" ref={grid}>
        {services.map((s, i) => <Card key={s.id} s={s} i={i} on={cart.includes(s.id)} toggle={() => toggle(s.id)} deal={deal} />)}
      </ul>
      <div className="tray-slot">
        <AnimatePresence>
          {picked.length > 0 && (
            <motion.div className="tray" initial={{ y: 90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 90, opacity: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 24 }}>
              <div className="tray__list" aria-live="polite"><span>הטיפול שלך</span><b>{picked.map((s) => s.name).join(' + ')}</b></div>
              <Total value={sum} />
              <ShinyButton variant="light" className="tray__go" href={waLink(text)} aria-label="לקביעת תור בוואטסאפ, נפתח בחלון חדש"><WaIcon /> <span className="tray__label">לקביעת תור</span></ShinyButton>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
