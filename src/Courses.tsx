import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { waLink } from './content'
import { courseFaq, courses, levels, practice, type Course } from './courses-content'
import { BrowMark, Contact, Heading, Thread, WaIcon } from './components/Bits'
import { LessonBrow } from './components/LessonBrow'
import { PracticeSheet } from './components/PracticeSheet'
import { Faq, Footer, Nav } from './components/Rest'
import { ShinyButton } from './components/ui/shiny-button'
import { asset } from './lib/asset'
import { CalmProvider, useCalm } from './lib/hooks'
import { useTone } from './lib/tone'
import './courses.css'

function Opening() {
  return (
    <section data-tone="0.968,0.955" className="c-open" id="top">
      <div className="c-open__copy">
        <h1>קורסים</h1>
        <p>לומדים לעצב גבות ולצייר שערות, מהמיפוי הראשון ועד טיפול מלא.</p>
        <div className="c-open__cta"><ShinyButton href="#join">לפרטים והרשמה</ShinyButton><ShinyButton variant="light" href="#syllabus">מה לומדים</ShinyButton></div>
      </div>
      <figure><PracticeSheet /><figcaption>אותה יד, שתים־עשרה גבות. הראשונה מהוססת, האחרונה כבר יודעת לאן היא הולכת.</figcaption></figure>
    </section>
  )
}

/* mounted once per course, so the observer always follows the list that is on screen */
function Lessons({ course, step, setStep }: { course: Course; step: number; setStep: (i: number) => void }) {
  const list = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setStep(Number((e.target as HTMLElement).dataset.i)) }), { rootMargin: innerWidth >= 860 ? '-46% 0px -46%' : '-62% 0px -30%' })
    list.current?.querySelectorAll('li').forEach((li) => io.observe(li))
    return () => io.disconnect()
  }, [setStep])
  return (
    <ol className="syl__list" ref={list}>
      {course.lessons.map((l, i) => <li key={l.title} data-i={i} className={i === step ? 'is-on' : ''}><h3>{l.title}</h3><p>{l.text}</p></li>)}
    </ol>
  )
}

function Syllabus({ id, pick }: { id: string; pick: (id: string) => void }) {
  const { calm } = useCalm()
  const course = courses.find((c) => c.id === id)!
  const [step, setStep] = useState(0)
  const facts = course.facts.filter((f) => f.value)

  return (
    <section data-tone="0.94,0.9" className="syl" id="syllabus" aria-labelledby="syl-title">
      <Heading id="syl-title" title="בוחרים קורס, רואים מה לומדים" />
      <div className="syl__tabs" role="group" aria-label="בחירת קורס">
        {courses.map((c) => (
          <button key={c.id} aria-pressed={c.id === id} onClick={() => { pick(c.id); setStep(0) }}>
            {c.id === id && <motion.span className="syl__pill" layoutId="course" transition={{ type: 'spring', stiffness: 320, damping: 30 }} />}
            <span>{c.short}</span>
          </button>
        ))}
      </div>
      <div className="syl__grid">
        <div className="syl__art">
          <LessonBrow step={step} total={course.lessons.length} label={`גבה שמתמלאת עם כל שיעור, שיעור ${step + 1} מתוך ${course.lessons.length}`} />
          <p aria-hidden="true"><b>{step + 1}</b> / {course.lessons.length}</p>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: calm ? 0 : 0.22 }}>
            <p className="syl__who">{course.who}</p>
            {facts.length > 0 && <dl className="syl__facts">{facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl>}
            <Lessons course={course} step={step} setStep={setStep} />
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}

function Practice() {
  return (
    <section data-tone="0.892,0.885" className="prac" aria-labelledby="prac-title">
      <Heading id="prac-title" title="קודם נייר, אחר כך לטקס, בסוף פנים" />
      <ol>
        {practice.map((p, i) => (
          <motion.li key={p.id} initial={{ opacity: 0, y: 70, rotate: (1 - i) * -5 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }} viewport={{ once: true, margin: '-12% 0px' }} transition={{ type: 'spring', stiffness: 90, damping: 16, delay: i * 0.14 }}>
            <div className={`prac__top prac__top--${p.id}`}>
              {p.id === 'face' ? <img src={asset('images/hero-1200.webp')} alt="גבות אמיתיות אחרי טיפול" loading="lazy" decoding="async" width={1200} height={891} /> : <BrowMark rich />}
            </div>
            <h3>{p.title}</h3><p>{p.text}</p>
          </motion.li>
        ))}
      </ol>
    </section>
  )
}

function Join({ id, pick }: { id: string; pick: (id: string) => void }) {
  const [level, setLevel] = useState(''), [err, setErr] = useState('')
  const name = useRef<HTMLInputElement>(null)
  const send = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const n = String(new FormData(e.currentTarget).get('name')).trim()
    if (!n) { setErr('צריך שם כדי שאדע מי כותבת'); name.current?.focus(); return }
    setErr('')
    const c = courses.find((x) => x.id === id)!
    window.open(waLink([`היי ירין, זאת ${n}.`, `אשמח לפרטים על ${c.name}: מועד, משך ומחיר.`, level && `הניסיון שלי: ${level}`].filter(Boolean).join('\n')), '_blank', 'noopener')
  }
  return (
    <section data-tone="0.945,0.955" className="book" id="join" aria-labelledby="join-title">
      <div className="book__copy"><Heading id="join-title" title="שומרים מקום"><p>ספרי לי איזה קורס מעניין אותך, ונמשיך משם בוואטסאפ.</p></Heading></div>
      <form className="book__form" onSubmit={send} noValidate>
        <label htmlFor="name">איך קוראים לך?</label>
        <input id="name" name="name" ref={name} autoComplete="given-name" aria-required="true" aria-invalid={!!err} aria-describedby={err ? 'name-err' : undefined} onChange={() => err && setErr('')} />
        {err && <p className="book__err" id="name-err" role="alert">{err}</p>}
        <fieldset><legend>איזה קורס?</legend><div className="chips">{courses.map((c) => <button type="button" key={c.id} aria-pressed={c.id === id} onClick={() => pick(c.id)}>{c.short}</button>)}</div></fieldset>
        <fieldset><legend>מה הניסיון שלך?</legend><div className="chips">{levels.map((l) => <button type="button" key={l} aria-pressed={l === level} onClick={() => setLevel(l === level ? '' : l)}>{l}</button>)}</div></fieldset>
        <div className="book__send"><ShinyButton type="submit"><WaIcon /> המשך בוואטסאפ</ShinyButton></div>
      </form>
    </section>
  )
}

function Page() {
  const { calm } = useCalm()
  const [id, setId] = useState(courses[0].id)
  useTone(calm)
  return (
    <>
      <a className="skip" href="#main">דילוג לתוכן</a>
      <Nav page="courses" />
      <main id="main" tabIndex={-1} key={calm ? 'calm' : 'live'}>
        <Opening />
        <Thread />
        <Syllabus id={id} pick={setId} />
        <Practice />
        <Faq items={courseFaq} title="לפני שנרשמים" />
        <Join id={id} pick={setId} />
      </main>
      <Footer />
      <Contact />
    </>
  )
}

export default function Courses() {
  return <CalmProvider><Page /></CalmProvider>
}
