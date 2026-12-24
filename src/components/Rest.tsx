import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionTemplate, useScroll, useTransform } from 'motion/react'
import { faq, microblading, reviews, services, studio, waLink } from '../content'
import { asset } from '../lib/asset'
import { smooth } from '../lib/brow'
import { useCalm } from '../lib/hooks'
import { Heading, WaIcon } from './Bits'
import { Logo } from './Logo'
import { Total } from './Prices'
import { ShinyButton } from './ui/shiny-button'

const home = import.meta.env.BASE_URL
const links = [[`${home}#prices`, 'מחירון'], [`${home}#works`, 'לפני ואחרי'], [`${home}#microblading`, 'מיקרובליידינג'], [`${home}courses/`, 'קורסים'], [`${home}#faq`, 'שאלות']]

type Page = 'home' | 'courses' | 'accessibility'

export function Nav({ page = 'home' }: { page?: Page }) {
  const { calm } = useCalm()
  const current = (h: string) => (page === 'courses' && h.endsWith('courses/') ? 'page' as const : undefined)
  const [open, setOpen] = useState(false), [solid, setSolid] = useState(false)
  /* on the home page the big YF is the logo, so the small one waits until the big one is gone */
  const [bare, setBare] = useState(page === 'home')
  useEffect(() => {
    const f = () => { setSolid(scrollY > innerHeight * 0.12); setBare(page === 'home' && scrollY < innerHeight * (calm ? 0.6 : 0.22)) }
    f(); addEventListener('scroll', f, { passive: true })
    return () => removeEventListener('scroll', f)
  }, [page, calm])
  const button = useRef<HTMLButtonElement>(null), drawer = useRef<HTMLElement>(null)
  /* while the drawer is open: the page stays still, Escape closes, and Tab stays between the button and the links */
  useEffect(() => {
    if (!open) return
    const page = document.documentElement, wide = matchMedia('(min-width: 861px)'), shut = () => setOpen(false)
    page.style.overflow = 'hidden'
    drawer.current?.querySelector('a')?.focus({ preventScroll: true })
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { shut(); button.current?.focus(); return }
      if (e.key !== 'Tab') return
      const stops = [button.current!, ...drawer.current!.querySelectorAll('a')], i = stops.indexOf(document.activeElement as HTMLAnchorElement), n = stops.length
      e.preventDefault(); stops[(i + (e.shiftKey ? -1 : 1) + n) % n].focus()
    }
    addEventListener('keydown', key); wide.addEventListener('change', shut)
    return () => { page.style.overflow = ''; removeEventListener('keydown', key); wide.removeEventListener('change', shut) }
  }, [open])
  return (
    <header className={`nav ${solid || open ? 'nav--solid' : ''} ${bare ? 'nav--bare' : ''}`}>
      <button ref={button} className="nav__menu" aria-expanded={open} aria-controls={open ? 'menu' : undefined} aria-label={open ? 'סגירת תפריט' : 'פתיחת תפריט'} onClick={() => setOpen(!open)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <motion.path initial={false} animate={{ d: open ? 'M6 6 L18 18' : 'M4 6.5 L20 6.5' }} />
          <motion.path initial={false} animate={{ d: open ? 'M12 12 L12 12' : 'M4 12 L20 12', opacity: open ? 0 : 1 }} />
          <motion.path initial={false} animate={{ d: open ? 'M6 18 L18 6' : 'M10 17.5 L20 17.5' }} />
        </svg>
      </button>
      <AnimatePresence>
        {open && <motion.div key="veil" className="menu__veil" onClick={() => setOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} />}
        {open && (
          <motion.nav key="menu" ref={drawer} id="menu" className="menu" aria-label="תפריט נייד" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 330, damping: 36 }}>
            {links.map(([h, t], i) => <motion.a key={h} href={h} aria-current={current(h)} onClick={() => setOpen(false)} initial={{ opacity: 0, x: 44 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + 0.045 * i, duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}>{t}</motion.a>)}
          </motion.nav>
        )}
      </AnimatePresence>
      <a className="logo" href={page === 'home' ? '#top' : home} aria-label={`${studio.fullName}, ${studio.tagline}, לראש העמוד`}><Logo small /></a>
      <nav className="nav__links" aria-label="ניווט ראשי">{links.map(([h, t]) => <a key={h} href={h} aria-current={current(h)}>{t}</a>)}</nav>
      {page === 'home' ? <ShinyButton size="sm" href="#book">קביעת תור</ShinyButton> : <ShinyButton size="sm" href={page === 'courses' ? '#join' : `${home}#book`}>{page === 'courses' ? 'הרשמה לקורס' : 'קביעת תור'}</ShinyButton>}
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
    <section data-tone="0.957,0.952" className="about" ref={ref} aria-labelledby="about-title">
      <motion.div className="about__pic" style={{ clipPath: open }}>
        <motion.img style={{ y, scale: 1.15 }} src={asset('images/studio.webp')} srcSet={`${asset('images/studio-800.webp')} 800w, ${asset('images/studio.webp')} 1500w`} sizes="(max-width: 860px) 100vw, 50vw" alt="ירין מעצבת גבות ללקוחה בסטודיו, תעודות תלויות על הקיר" loading="lazy" decoding="async" width={1500} height={1707} />
      </motion.div>
      <div className="about__copy">
        <Heading id="about-title" title="נעים להכיר, ירין פאניאן" />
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
            <h3><button aria-expanded={open === i} aria-controls={open === i ? `a${i}` : undefined} id={`q${i}`} onClick={() => setOpen(open === i ? null : i)}>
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
        <input id="name" name="name" ref={name} autoComplete="given-name" aria-required="true" aria-invalid={!!err} aria-describedby={err ? 'name-err' : undefined} onChange={() => err && setErr('')} />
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

export function Footer({ page = 'home' }: { page?: Page }) {
  return (
    <footer data-tone="0.958,0.968" className="foot">
      <div className="foot__name" aria-hidden="true"><Logo /></div>
      <div className="foot__row">
        <p>{studio.fullName}, {studio.tagline}</p>
        {page === 'courses' && <a href={`tel:${studio.phone.replace('-', '')}`}><bdi>{studio.phone}</bdi></a>}
        {page !== 'accessibility' && <a href={`${home}accessibility/`}>הצהרת נגישות</a>}
      </div>
      <p className="foot__small">המידע על מיקרובליידינג כללי ואינו ייעוץ רפואי. ההנחיה הקובעת היא זו שתקבלי בסטודיו.</p>
    </footer>
  )
}
