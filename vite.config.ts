import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
// @ts-expect-error 純 JS 的建置腳本，沒有型別
import { buildContent } from './scripts/build-content.mjs'

// 開發時改 content/ 存檔 ⇒ 重建 src/generated/ ⇒ 頁面自動更新
function contentPlugin(): Plugin {
  return {
    name: 'futurehuman-content',
    buildStart() { buildContent() },
    configureServer(server) {
      server.watcher.add('content')
      server.watcher.on('change', f => {
        if (!f.includes('/content/')) return
        try { buildContent(); server.config.logger.info('content 已重建') }
        catch (e) { server.config.logger.error(String(e)) }
      })
    },
  }
}

export default defineConfig({
  plugins: [contentPlugin(), react()],
  build: { outDir: 'dist', emptyOutDir: true },
})
