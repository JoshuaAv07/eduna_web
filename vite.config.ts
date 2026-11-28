import { defineConfig } from 'vite'
import { devtools } from '@tanstack/devtools-vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'

const port = Number(process.env.PORT ?? 3000)
const host = process.env.HOST ?? 'localhost'

const config = defineConfig({
  resolve: { tsconfigPaths: true },
  server: { port, host },
  plugins: [
    devtools(),
    tanstackStart(),
    nitro({ preset: 'vercel' }),
    tailwindcss(),
    viteReact(),
  ],
})

export default config
