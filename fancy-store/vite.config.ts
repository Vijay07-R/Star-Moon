import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative base: the built folder works from any path or static host.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 1000 },
})
