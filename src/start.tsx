import { StrictMode, type ComponentType } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/noto-sans-hebrew'
import './styles.css'
import './lib/a11y'

export const start = (Page: ComponentType) => createRoot(document.getElementById('root')!).render(<StrictMode><Page /></StrictMode>)
