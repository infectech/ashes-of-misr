import { defineConfig } from 'vite'
import { readdirSync } from 'node:fs'
// Discover optional art at startup/build without probing nonexistent URLs in the browser.
export default defineConfig({
  base: './',
  build: { chunkSizeWarningLimit: 1600 },
  define: {
    __ART_FILES__: JSON.stringify(readdirSync('public/assets').filter((name) => name.endsWith('.png'))),
  },
})
