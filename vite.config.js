import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { viteStaticCopy } from 'vite-plugin-static-copy'

export default defineConfig({
  base: './',
  plugins: [
    vue(),
    viteStaticCopy({
      targets: [
        {
          src: 'node_modules/layui/dist/*',
          dest: 'vendor/layui'
        }
      ]
    })
  ],
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
})
