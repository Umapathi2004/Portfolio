import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resumeDownloadPath, resumeUrl } from './src/profiles.js'

const hostedResume = new URL(resumeUrl)

async function downloadResume() {
  const response = await fetch(resumeUrl, { signal: AbortSignal.timeout(15_000) })
  if (!response.ok || response.headers.get('content-type')?.split(';')[0] !== 'application/pdf') {
    throw new Error(`Could not fetch the hosted résumé PDF (HTTP ${response.status}).`)
  }
  return new Uint8Array(await response.arrayBuffer())
}

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'resume-download',
      async generateBundle() {
        const pdf = await downloadResume()
        this.emitFile({
          type: 'asset',
          fileName: resumeDownloadPath.slice(1),
          source: pdf,
        })
      },
    },
  ],
  server: {
    proxy: {
      [`^${resumeDownloadPath.replace('.', '\\.')}($|\\?)`]: {
        target: hostedResume.origin,
        changeOrigin: true,
        rewrite: () => hostedResume.pathname + hostedResume.search,
      },
    },
  },
  preview: { proxy: {} },
})
