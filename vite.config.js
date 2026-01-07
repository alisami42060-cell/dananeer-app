import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './',
  server: {
    watch: {
      ignored: ['**/android/**', '**/ios/**'],
    },
  },
  optimizeDeps: {
    entries: ['src/**/*.{js,jsx,ts,tsx}', 'index.html'],
    exclude: ['@capacitor/android', '@capacitor/ios'],
  },
})
