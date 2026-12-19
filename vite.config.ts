import { defineConfig } from 'vite'
import { base } from './src/site.ts'

export default defineConfig({
  base,
  build: {
    manifest: true,
    rollupOptions: { input: 'src/client.ts' },
  },
})
