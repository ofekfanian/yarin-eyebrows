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

export function ShinyButton({ children, variant = 'dark', size = 'md', className = '', ...rest }: LinkProps | ButtonProps) {
  const cls = `shiny shiny--${variant} shiny--${size} ${className}`
  if (rest.href !== undefined) {
    const outside = rest.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {}
    return <a {...outside} {...rest} className={cls}><span>{children}{outside.target && !rest['aria-label'] && <span className="sr"> (נפתח בחלון חדש)</span>}</span></a>
  }
  return <button type="button" {...rest} className={cls}><span>{children}</span></button>
}
