import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionTemplate, useScroll, useTransform } from 'motion/react'
import { faq, microblading, reviews, services, studio, waLink } from '../content'
import { asset } from '../lib/asset'
import { smooth } from '../lib/brow'
import { useCalm } from '../lib/hooks'
import { BrowMark, Heading, WaIcon } from './Bits'
import { Total } from './Prices'
import { ShinyButton } from './ui/shiny-button'

const home = import.meta.env.BASE_URL
const links = [[`${home}#prices`, 'מחירון'], [`${home}#works`, 'לפני ואחרי'], [`${home}#microblading`, 'מיקרובליידינג'], [`${home}courses/`, 'קורסים'], [`${home}#faq`, 'שאלות']]

export function Nav({ page = 'home' }: { page?: 'home' | 'courses' }) {
  const current = (h: string) => (page === 'courses' && h.endsWith('courses/') ? 'page' as const : undefined)
  const [open, setOpen] = useState(false), [solid, setSolid] = useState(false)
  useEffect(() => {
    const f = () => setSolid(scrollY > innerHeight * 0.12)
    f(); addEventListener('scroll', f, { passive: true })
    return () => removeEventListener('scroll', f)
  }, [])
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [open])
  return (
    <header className={`nav ${solid || open ? 'nav--solid' : ''}`}>
      <a className="logo" href={page === 'home' ? '#top' : home} aria-label={`${studio.name}, ${studio.tagline}, לראש העמוד`}><BrowMark now /><span>{studio.name}</span></a>
      <nav className="nav__links" aria-label="ניווט ראשי">{links.map(([h, t]) => <a key={h} href={h} aria-current={current(h)}>{t}</a>)}</nav>
      {page === 'home' ? <ShinyButton size="sm" href="#book">קביעת תור</ShinyButton> : <ShinyButton size="sm" href="#join">הרשמה לקורס</ShinyButton>}
      <button className="nav__menu" aria-expanded={open} aria-controls="menu" aria-label={open ? 'סגירת תפריט' : 'פתיחת תפריט'} onClick={() => setOpen(!open)}>
        <svg viewBox="0 0 32 32" aria-hidden="true"><motion.path animate={{ d: open ? 'M7 7 Q16 16 25 25' : 'M4 12 Q15 5 28 13' }} initial={false} /><motion.path animate={{ d: open ? 'M7 25 Q16 16 25 7' : 'M4 21 Q15 14 28 22' }} initial={false} /></svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.nav id="menu" className="menu" aria-label="תפריט נייד" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
            {links.map(([h, t], i) => <motion.a key={h} href={h} aria-current={current(h)} onClick={() => setOpen(false)} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }}>{t}</motion.a>)}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

export function About() {
  const { calm } = useCalm()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], calm ? ['0%', '0%'] : ['-7%', '7%'])
  const shut = useTransform(() => (calm ? 0 : 1 - smooth(scrollYProgress.get(), 0.08, 0.38)))
  const ty = useTransform(shut, (v) => v * 38), tx = useTransform(shut, (v) => v * 12), rad = useTransform(shut, (v) => 28 + v * 170)
  const open = useMotionTemplate`inset(${ty}% ${tx}% ${ty}% ${tx}% round ${rad}px)`
  return (
    <section data-tone="0.888,0.9" className="about" ref={ref} aria-labelledby="about-title">
      <motion.div className="about__pic" style={{ clipPath: open }}>
        <motion.img style={{ y, scale: 1.15 }} src={asset('images/studio.webp')} srcSet={`${asset('images/studio-800.webp')} 800w, ${asset('images/studio.webp')} 1500w`} sizes="(max-width: 860px) 100vw, 50vw" alt="ירין מעצבת גבות ללקוחה בסטודיו, תעודות תלויות על הקיר" loading="lazy" decoding="async" width={1500} height={1707} />
      </motion.div>
      <div className="about__copy">
        <Heading id="about-title" title="נעים להכיר, ירין רפאל" />
        <p>אני מעצבת ומטפחת גבות. אצלי מתחילים מהגבה שכבר יש לך: מסתכלים על הקו הטבעי, על כיוון הצמיחה ועל הפנים, ורק אז מורידים שערה ראשונה.</p>
        <p>אותה יד עושה הכול, מעיצוב של כמה דקות ועד מיקרובליידינג. המטרה לא משתנה: שיגידו לך שאת נראית טוב, בלי לדעת להצביע על הסיבה.</p>
      </div>
    </section>
  )
}

export function Reviews() {
  if (!reviews.length) return null
  return (
    <section className="reviews" aria-labelledby="reviews-title">
      <Heading id="reviews-title" title="מה אומרות הלקוחות" />
      <ul>{reviews.map((r) => <li key={r.name}><p>{r.text}</p><b>{r.name}</b></li>)}</ul>
    </section>
  )
}

export function Faq({ items = faq, title = 'שאלות שחוזרות על עצמן' }: { items?: { q: string; a: string }[]; title?: string }) {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <section data-tone="0.915,0.93" className="faq" id="faq" aria-labelledby="faq-title">
      <Heading id="faq-title" title={title} />
      <div className="faq__list">
        {items.map((f, i) => (
          <div className="faq__row" key={f.q}>
            <h3><button aria-expanded={open === i} aria-controls={`a${i}`} id={`q${i}`} onClick={() => setOpen(open === i ? null : i)}>
              <span>{f.q}</span>
              <svg viewBox="0 0 40 24" aria-hidden="true"><motion.path initial={false} animate={{ d: open === i ? 'M5 7 Q20 25 35 7' : 'M5 16 Q20 1 35 16' }} transition={{ type: 'spring', stiffness: 260, damping: 18 }} /></svg>
            </button></h3>
            <AnimatePresence initial={false}>
              {open === i && <motion.div id={`a${i}`} role="region" aria-labelledby={`q${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}><p>{f.a}</p></motion.div>}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </section>
  )
}

export function Book({ cart, toggle }: { cart: string[]; toggle: (id: string) => void }) {
  const all = [...services, microblading]
  const picked = all.filter((s) => cart.includes(s.id)), sum = picked.reduce((n, s) => n + s.price, 0)
  const [err, setErr] = useState('')
  const name = useRef<HTMLInputElement>(null)
  const send = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const d = new FormData(e.currentTarget), n = String(d.get('name')).trim(), when = String(d.get('when')).trim()
    if (!n) { setErr('צריך שם כדי שאדע מי כותבת'); name.current?.focus(); return }
    setErr('')
    const text = [`היי ירין, זאת ${n}.`, picked.length ? `אשמח לקבוע תור ל${picked.map((s) => s.name).join(', ')} (סה״כ ${sum.toLocaleString('he-IL')} ₪).` : 'אשמח לקבוע תור.', when && `נוח לי: ${when}`].filter(Boolean).join('\n')
    window.open(waLink(text), '_blank', 'noopener')
  }
  return (
    <section data-tone="0.942,0.952" className="book" id="book" aria-labelledby="book-title">
      <div className="book__copy">
        <Heading id="book-title" title="קובעים תור"><p>ספרי לי איזה טיפול מעניין אותך, ונמשיך משם בוואטסאפ.</p></Heading>
        <a className="book__phone" href={`tel:${studio.phone.replace('-', '')}`}><bdi>{studio.phone}</bdi></a>
        {studio.address && <p>{studio.address}</p>}{studio.hours && <p>{studio.hours}</p>}
      </div>
      <form className="book__form" onSubmit={send} noValidate>
        <label htmlFor="name">איך קוראים לך?</label>
        <input id="name" name="name" ref={name} autoComplete="given-name" aria-invalid={!!err} aria-describedby={err ? 'name-err' : undefined} onChange={() => err && setErr('')} />
        {err && <p className="book__err" id="name-err" role="alert">{err}</p>}
        <fieldset><legend>מה עושים?</legend>
          <div className="chips">{all.map((s) => (
            <motion.button type="button" key={s.id} aria-pressed={cart.includes(s.id)} onClick={() => toggle(s.id)} whileTap={{ scale: 0.94 }}>{s.name}</motion.button>
          ))}</div>
        </fieldset>
        <label htmlFor="when">מתי נוח לך? <small>לא חובה</small></label>
        <input id="when" name="when" placeholder="למשל: יום שלישי אחרי 16:00" />
        <div className="book__send"><ShinyButton type="submit"><WaIcon /> המשך בוואטסאפ</ShinyButton>{sum > 0 && <Total value={sum} />}</div>
      </form>
    </section>
  )
}

export function Footer() {
  const { calm, toggle } = useCalm()
  return (
    <footer data-tone="0.958,0.968" className="foot">
      <div className="foot__name" aria-hidden="true"><BrowMark rich /><span>{studio.name}</span></div>
      <div className="foot__row">
        <p>{studio.fullName}, {studio.tagline}</p>
        <a href={`${home}courses/`}>קורסים</a>
        <a href={`tel:${studio.phone.replace('-', '')}`}><bdi>{studio.phone}</bdi></a>
        {studio.instagram && <a href={studio.instagram}>אינסטגרם</a>}
        <button onClick={toggle} aria-pressed={calm}>{calm ? 'הפעלת אנימציות' : 'עצירת אנימציות'}</button>
      </div>
      <p className="foot__small">המידע על מיקרובליידינג כללי ואינו ייעוץ רפואי. ההנחיה הקובעת היא זו שתקבלי בסטודיו.</p>
    </footer>
  )
}

/* shown only where there is no other booking button on screen */
export function Fab() {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const f = () => {
      const a = document.getElementById('prices')?.getBoundingClientRect().top ?? 0, b = document.getElementById('book')?.getBoundingClientRect().top ?? 0
      setOn(a < innerHeight * 0.4 && b > innerHeight * 0.7)
    }
    f(); addEventListener('scroll', f, { passive: true })
    return () => removeEventListener('scroll', f)
  }, [])
  return (
    <AnimatePresence>
      {on && (
        <motion.div className="fab" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
          <ShinyButton href={waLink('היי ירין, אשמח לקבוע תור')} aria-label="וואטסאפ לירין"><WaIcon /></ShinyButton>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
