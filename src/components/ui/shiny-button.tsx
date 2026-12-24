import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import './shiny-button.css'

interface Look {
  children: ReactNode
  /** dark: יין עם זוהר ורוד. light: בהיר, לרקעים כהים ולכפתור משני */
  variant?: 'dark' | 'light'
  size?: 'md' | 'sm'
  className?: string
}
type LinkProps = Look & { href: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof Look | 'href'>
type ButtonProps = Look & { href?: undefined } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof Look>

/** One turn of the glint when a button scrolls into view. The fixed buttons are always in view, so they only glint on hover. */
function glint(el: HTMLElement | null) {
  if (!el || el.closest('.nav, .dock, .access')) return
  let timer = 0
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('is-live'); clearTimeout(timer); timer = window.setTimeout(() => el.classList.remove('is-live'), 3000) } }, { threshold: 0.6 })
  io.observe(el)
  return () => { clearTimeout(timer); io.disconnect() }
}

export function ShinyButton({ children, variant = 'dark', size = 'md', className = '', ...rest }: LinkProps | ButtonProps) {
  const cls = `shiny shiny--${variant} shiny--${size} ${className}`
  if (rest.href !== undefined) {
    const outside = rest.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {}
    return <a ref={glint} {...outside} {...rest} className={cls}><span>{children}{outside.target && !rest['aria-label'] && <span className="sr"> (נפתח בחלון חדש)</span>}</span></a>
  }
  return <button ref={glint} type="button" {...rest} className={cls}><span>{children}</span></button>
}
