import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { NONE, readPrefs, savePrefs, type Prefs } from '../lib/a11y'
import { useCalm } from '../lib/hooks'
import { ShinyButton } from './ui/shiny-button'

const Person = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="4.200" r="1.700" fill="currentColor" stroke="none" /><path d="M4.500 8.400 C7 9.300 9.300 9.700 12 9.700 S17 9.300 19.500 8.400" /><path d="M12 9.700 V14.200 M12 14.200 L8.600 21 M12 14.200 L15.400 21" />
  </svg>
)

function Switch({ on, set, children }: { on: boolean; set: () => void; children: React.ReactNode }) {
  return <button type="button" role="switch" aria-checked={on} className="access__switch" onClick={set}><span>{children}</span><i aria-hidden="true" /></button>
}

export function Access() {
  const { calm, toggle } = useCalm()
  const [open, setOpen] = useState(false), [p, setP] = useState<Prefs>(readPrefs)
  const root = useRef<HTMLElement>(null), panel = useRef<HTMLDivElement>(null)
  const change = (next: (old: Prefs) => Partial<Prefs>) => { const old = readPrefs(), n = { ...old, ...next(old) }; setP(n); savePrefs(n) }
  const close = (back = true) => { setOpen(false); if (back) root.current?.querySelector<HTMLButtonElement>('.access__open')?.focus() }

  useEffect(() => {
    if (!open) return
    panel.current?.focus()
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    const out = (e: Event) => { if (!root.current?.contains(e.target as Node)) close(false) }
    addEventListener('keydown', key); addEventListener('pointerdown', out); addEventListener('focusin', out)
    return () => { removeEventListener('keydown', key); removeEventListener('pointerdown', out); removeEventListener('focusin', out) }
  }, [open])

  return (
    <aside ref={root} className="access" aria-label="נגישות">
      <ShinyButton variant="light" className="access__open" aria-label="תפריט נגישות" aria-expanded={open} aria-haspopup="dialog" onClick={() => (open ? close() : setOpen(true))}><Person /></ShinyButton>
      <AnimatePresence>
        {open && (
          <motion.div ref={panel} className="access__panel" role="dialog" aria-labelledby="access-title" tabIndex={-1} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 14 }} transition={{ duration: calm ? 0 : 0.2 }}>
            <div className="access__top"><h2 id="access-title">נגישות</h2><button type="button" onClick={() => close()} aria-label="סגירת תפריט הנגישות"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M5 5 L19 19 M19 5 L5 19" /></svg></button></div>
            <div role="group" aria-labelledby="access-size">
              <p id="access-size">גודל טקסט</p>
              <div className="access__sizes">
                {['רגיל', 'גדול', 'גדול יותר', 'הכי גדול'].map((name, i) => <button type="button" key={name} aria-pressed={p.size === i} aria-label={`א ${name}`} style={{ fontSize: 16 + i * 5 }} onClick={() => change(() => ({ size: i as Prefs['size'] }))}>א</button>)}
              </div>
            </div>
            <Switch on={p.contrast} set={() => change((o) => ({ contrast: !o.contrast }))}>ניגודיות גבוהה</Switch>
            <Switch on={p.links} set={() => change((o) => ({ links: !o.links }))}>הדגשת קישורים וכפתורים</Switch>
            <Switch on={p.spacing} set={() => change((o) => ({ spacing: !o.spacing }))}>ריווח טקסט</Switch>
            <Switch on={calm} set={toggle}>עצירת אנימציות</Switch>
            <div className="access__end">
              <button type="button" onClick={() => { setP(NONE); savePrefs(NONE); if (calm) toggle() }}>איפוס הכול</button>
              <a href={`${import.meta.env.BASE_URL}accessibility/`}>הצהרת נגישות</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  )
}
