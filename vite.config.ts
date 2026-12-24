import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

const page = (path: string) => fileURLToPath(new URL(path, import.meta.url))

export default defineConfig(({ command, mode, isPreview }) => {
  /* the live site sits under the path in VITE_SITE; local development stays at the root */
  const site = new URL(loadEnv(mode, page('.')).VITE_SITE)
  return {
    base: command === 'build' || isPreview ? `${site.pathname.replace(/\/$/, '')}/` : '/',
    plugins: [react()],
    build: { rolldownOptions: { input: { home: page('./index.html'), courses: page('./courses/index.html'), accessibility: page('./accessibility/index.html') } } },
  }
})
