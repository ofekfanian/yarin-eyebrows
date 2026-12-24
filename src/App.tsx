import { useEffect, useState } from 'react'
import { CalmProvider, useCalm } from './lib/hooks'
import { Hero } from './components/Hero'
import { Process } from './components/Process'
import { Prices } from './components/Prices'
import { Gallery } from './components/Gallery'
import { Faces } from './components/Faces'
import { Micro } from './components/Micro'
import { About, Book, Fab, Faq, Footer, Nav, Reviews } from './components/Rest'
import { useTone } from './lib/tone'
import { Thread } from './components/Bits'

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
      <a className="skip" href="#prices">דילוג לתוכן</a>
      <Nav />
      <main key={calm ? 'calm' : 'live'}>
        <Hero />
        <Process />
        <Thread />
        <Prices cart={cart} toggle={toggle} />
        <Thread />
        <Gallery />
        <Faces />
        <Micro />
        <About />
        <Reviews />
        <Thread />
        <Faq />
        <Book cart={cart} toggle={toggle} />
      </main>
      <Footer />
      <Fab />
    </>
  )
}

export default function App() {
  return <CalmProvider><Page /></CalmProvider>
}
