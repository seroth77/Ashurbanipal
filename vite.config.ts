import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const bggCredentials = Buffer.from(`${env.BGG_USERNAME}:${env.BGG_PASSWORD}`).toString('base64')

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        '/api/bgg': {
          target: 'https://boardgamegeek.com/xmlapi2',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/bgg/, ''),
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; BoardGameTracker/1.0)',
            'Authorization': `Basic ${bggCredentials}`,
          },
        },
      },
    },
  }
})
