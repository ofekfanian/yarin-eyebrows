import { StrictMode, type ComponentType } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/noto-sans-hebrew/standard.css'
import './styles.css'

/* שני דפים: הבית והקורסים. כל אחד נטען רק כשצריך אותו */
const load: Promise<{ default: ComponentType }> = /\/courses(\/|$)/.test(location.pathname) ? import('./Courses') : import('./App')

load.then(({ default: Page }) => createRoot(document.getElementById('root')!).render(<StrictMode><Page /></StrictMode>))
