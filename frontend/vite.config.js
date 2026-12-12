import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Backend cible du proxy dev/preview. BACKEND_URL peut être :
// - une URL complète (http://backend:8000 en Docker local)
// - un host:port privé Render (http:// ajouté)
// - un hostname public Render sans schéma (https:// ajouté)
function backendTarget() {
  const raw = (process.env.BACKEND_URL || '').trim()
  if (!raw) return 'http://localhost:8000'
  const cleaned = raw.replace(/\/$/, '')
  if (/^https?:\/\//.test(cleaned)) return cleaned
  return cleaned.includes(':') ? `http://${cleaned}` : `https://${cleaned}`
}

const backend = backendTarget()
const proxy = { '/api': backend, '/r': backend }

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: { host: true, allowedHosts: true, proxy },
  preview: { host: true, allowedHosts: true, proxy },
})
