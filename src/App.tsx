import { useEffect, useState } from 'react'
import { CalmProvider, useCalm } from './lib/hooks'
import { Hero } from './components/Hero'
import { Process } from './components/Process'
import { Prices } from './components/Prices'
import { Gallery } from './components/Gallery'
import { Micro } from './components/Micro'
import { About, Book, Faq, Footer, Nav, Reviews } from './components/Rest'
import { useTone } from './lib/tone'
import { Contact, Thread } from './components/Bits'

function Page() {
  const [cart, setCart] = useState<string[]>([])
  const { calm } = useCalm()
  useTone(calm)
  /* arriving from the courses page with a #section in the address */
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1))
    if (id && id !== 'top') requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }))
  }, [])
  const toggle = (id: string) => setCart((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]))
  return (
    <>
      <a className="skip" href="#main">דילוג לתוכן</a>
      <Nav />
      <main id="main" tabIndex={-1} key={calm ? 'calm' : 'live'}>
        <Hero />
        <About />
        <Process />
        <Thread />
        <Prices cart={cart} toggle={toggle} />
        <Thread />
        <Gallery />
        <Micro />
        <Reviews />
        <Thread />
        <Faq />
        <Book cart={cart} toggle={toggle} />
      </main>
      <Footer />
      <Contact />
    </>
  )
}

export default function App() {
  return <CalmProvider><Page /></CalmProvider>
}
