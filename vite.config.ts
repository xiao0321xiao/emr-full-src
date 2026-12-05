import path from 'path';
import { defineConfig } from '@lark-apaas/coding-preset-vite-react';

export default defineConfig({
  /* 本地部署版：把 /api 反代到本机 3000 端口的后端服务。
     没有这段时，/api/xxx 会被 vite 的 SPA 回退吃掉，返回 index.html，
     前端所有档案/邮件/患者/量表封面页面都会报“渲染加载失败”。 */
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true,
      },
      /* EMR 文书正文里的院徽、印章、图片统一是 /hmEditor/... 绝对路径。
         这些资源只存在于 3071 编辑器服务，5173 宿主页面直接请求会被 SPA 回退成
         index.html（Content-Type: text/html），浏览器因此显示破图。这里整段反代到 3071，
         宿主页、打印预览、导出 HTML 里的所有编辑器资源都按原路径直接可读。 */
      '/hmEditor': {
        target: 'http://127.0.0.1:3071',
        changeOrigin: true,
      },
      '/emr-assets': {
        target: 'http://127.0.0.1:3071',
        changeOrigin: true,
      },
      '/signatures': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true,
      },
      '/openapi': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true,
      },
      /* 量表封面等静态图片存在线上平台的 storage 路径（/spark/app/<appid>/runtime/api/v1/storage/...），
         本地直接取会 404 变成灰块，这里反代到线上应用域名，无需登录即可取图。 */
      '/spark': {
        target: 'https://4m9azbudyy6c0.doubaoapps.com',
        changeOrigin: true,
        secure: true,
        /* 线上接口挂在 /app/<appId>/api 下，这里把 /spark/xxx 重写成 /app/<appId>/xxx，
           这样本地就能直接调用线上的测评码、测评提交、量表等接口 */
        rewrite: (p: string) => p.replace(/^\/spark/, '/app/app_17g2wq2fxk3'),
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'client/src'),
    },
  },
  build: {
    minify: 'esbuild',
    cssCodeSplit: false,
    sourcemap: false,
    chunkSizeWarningLimit: 3000,
    target: 'es2019',
    reportCompressedSize: false,
    rollupOptions: {
      output: {
        manualChunks(id: string): string | undefined {
          if (id.includes('node_modules')) {
            if (
              id.includes('echarts') ||
              id.includes('echarts-for-react') ||
              id.includes('zrender')
            ) {
              return 'echarts-vendor';
            }
            return 'vendor';
          }
          return undefined;
        },
      },
    },
  },
});
