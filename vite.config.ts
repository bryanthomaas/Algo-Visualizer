import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function replaceBlock(
  source: string,
  startAnchor: string,
  endAnchor: string,
  replacement: string,
  label: string
): string {
  const startIdx = source.indexOf(startAnchor)
  if (startIdx === -1) {
    throw new Error(`[glissePerfPlugin] Could not find start anchor for ${label}`)
  }
  const endIdx = source.indexOf(endAnchor, startIdx)
  if (endIdx === -1 || endIdx <= startIdx) {
    throw new Error(`[glissePerfPlugin] Could not find end anchor for ${label}`)
  }
  return source.slice(0, startIdx) + replacement + source.slice(endIdx)
}

function glissePerfPlugin(): Plugin {
  return {
    name: 'glisse-perf-no-refraction',
    transform(code, id) {
      const normalizedId = id.replace(/\\/g, '/')
      if (!normalizedId.endsWith('/node_modules/glisse/dist/index.js')) {
        return null
      }

      let nextCode = replaceBlock(
        code,
        'function createLens(glass, content, options, replaces) {',
        'function createBackdropLens(glass, options) {',
        'function createLens() {\n\treturn { setActive() {}, update() {}, refit() {}, destroy() {} };\n}\n',
        'createLens'
      )

      nextCode = replaceBlock(
        nextCode,
        'function createBackdropLens(glass, options) {',
        'const backdrops = /* @__PURE__ */ new Map();',
        'function createBackdropLens() {\n\treturn { update() {}, refit() {}, destroy() {} };\n}\n',
        'createBackdropLens'
      )

      nextCode = replaceBlock(
        nextCode,
        'function useRefraction(ref, selection = false, bendsBackdrop = true) {',
        'const SELECTION_PROPERTIES = [',
        'function useRefraction() {}\n',
        'useRefraction'
      )

      return { code: nextCode, map: null }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [glissePerfPlugin(), react(), tailwindcss()],
  optimizeDeps: {
    exclude: ['glisse'],
  },
  build: {
    chunkSizeWarningLimit: 1000,
  },
})
