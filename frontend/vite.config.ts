import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: { '/api': 'http://127.0.0.1:3000' } },
  // La política de contenido no admite fuentes ni guiones en línea.
  build: { assetsInlineLimit: 0 },
  test: { environment: 'jsdom', include: ['pruebas/**/*.test.{ts,tsx}'], setupFiles: ['pruebas/preparar.ts'] },
})
