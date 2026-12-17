import { defineConfig } from 'vite'

export default defineConfig({
  define: { 'import.meta.env.VITE_PUBLIC': JSON.stringify('1') }
})
