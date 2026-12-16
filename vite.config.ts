import { defineConfig, loadEnv } from 'vite'
import tailwind from '@tailwindcss/vite'

export default defineConfig(({mode}) => {
  const {PARTFLOW_API_PORT: configured} = loadEnv(mode, '.', 'PARTFLOW_API_PORT')
  const port = configured || '8081'
  if (!/^[1-9]\d{0,4}$/.test(port) || Number(port)>65535 || port==='8080')
    throw Error('PARTFLOW_API_PORT invalide ou réservé à Jenkins')
  return {
    plugins: [tailwind()],
    server: {proxy: {'/api/v1': 'http://127.0.0.1:'+port}},
    build: {emptyOutDir:false},
  }
})
