import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// Set to the repo name for a GitHub Pages project site (e.g. "/portfolio-2027/").
// Leave as "/" if deploying to a custom domain or a user/org root Pages site.
const GH_PAGES_BASE = '/portfolio-2027/';

export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? GH_PAGES_BASE : '/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
})
