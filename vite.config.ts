import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

/**
 * The security headers live in vercel.json (used when the app is online).
 * `npm run preview` sends the same headers, so they can be tested locally.
 * They are not used by `npm run dev`, which needs inline scripts for hot reload.
 */
type VercelConfig = { headers: { headers: { key: string; value: string }[] }[] }
const vercel = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8')) as VercelConfig
const securityHeaders = Object.fromEntries(vercel.headers[0].headers.map((h) => [h.key, h.value]))

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  preview: { headers: securityHeaders },
  build: {
    // The biggest file is the AI code (Anthropic SDK), which loads only when someone uses AI.
    chunkSizeWarningLimit: 600,
    rolldownOptions: {
      output: {
        // Libraries go in their own files: they change rarely, so browsers can keep
        // them cached when the app itself is updated.
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ },
            { name: 'motion', test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/ },
          ],
        },
      },
    },
  },
})
