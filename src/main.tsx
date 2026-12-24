import { StrictMode, type ComponentType } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/noto-sans-hebrew/standard.css'
import './styles.css'
import './lib/a11y'

/* שלושה דפים: הבית, הקורסים והצהרת הנגישות. כל אחד נטען רק כשצריך אותו */
const load: Promise<{ default: ComponentType }> = /\/courses(\/|$)/.test(location.pathname) ? import('./Courses') : /\/accessibility(\/|$)/.test(location.pathname) ? import('./Accessibility') : import('./App')

load.then(({ default: Page }) => createRoot(document.getElementById('root')!).render(<StrictMode><Page /></StrictMode>))
