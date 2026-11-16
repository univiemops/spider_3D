import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import { datasetPlugin } from './server/dataset.ts'

export default defineConfig(({ mode }) => {
  const { DATASET_ROOT } = loadEnv(mode, process.cwd(), 'DATASET_')
  const defaultRoot = fileURLToPath(new URL('../', import.meta.url))
  return {
    plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] }),
      tailwindcss(),
      datasetPlugin(DATASET_ROOT || defaultRoot),
    ],
  }
})

