import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Packages change less often than the site, so browsers can keep them
        // through an update. The star chart maths loads only when it's needed.
        manualChunks: (id) => (
          id.includes('/node_modules/') && !id.includes('/astronomy-engine/') ? 'packages' : undefined
        ),
      },
    },
  },
})
