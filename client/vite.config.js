import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

/**
 * Dev server only: serves `/front-desk` like `/front-desk/`, as the Express server does in production.
 * Without it, Vite falls back to the home page for a page URL without the trailing slash.
 */
function pagesWithoutSlash() {
  return {
    name: 'pages-without-slash',
    configureServer(server) {
      server.middlewares.use((request, _response, next) => {
        const [path, query] = (request.url ?? '').split('?')
        const isPage =
          path !== '/' &&
          !path.endsWith('/') &&
          !path.includes('.') &&
          existsSync(resolve(import.meta.dirname, `.${path}/index.html`))
        if (isPage) request.url = `${path}/${query ? `?${query}` : ''}`
        next()
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [tailwindcss(), svelte(), pagesWithoutSlash()],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rolldownOptions: {
      input: {
        home: resolve(import.meta.dirname, 'index.html'),
        raceControl: resolve(import.meta.dirname, 'race-control/index.html'),
        frontDesk: resolve(import.meta.dirname, 'front-desk/index.html'),
        lapLineTracker: resolve(
          import.meta.dirname,
          'lap-line-tracker/index.html',
        ),
        leaderBoard: resolve(import.meta.dirname, 'leader-board/index.html'),
        nextRace: resolve(import.meta.dirname, 'next-race/index.html'),
        raceCountdown: resolve(
          import.meta.dirname,
          'race-countdown/index.html',
        ),
        raceFlags: resolve(import.meta.dirname, 'race-flags/index.html'),
      },
    },
  },
  server: {
    proxy: {
      '/socket.io': {
        target: 'http://localhost:3000',
        ws: true,
      },
    },
  },
})
