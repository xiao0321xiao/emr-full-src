import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/* 本地救急配置：
   1) 去掉 @tailwindcss/vite：Vite 8 在 Windows 上重启后会卡在 Tailwind 扫描；
   2) Tailwind 样式改用已编译好的 client/public/local-tailwind.css，静态 link 注入；
   3) 全局 index.css 仅在本地开发时重定向到空的 index.local.css，云端构建不受影响。 */
/* client-toolkit 依赖平台注入的 virtual:capabilities；本地没有平台 preset，注册一个空表。 */
function localCapabilities() {
  const virtualId = 'virtual:capabilities';
  const resolvedId = '\0' + virtualId;
  return {
    name: 'local-capabilities',
    config() {
      return { optimizeDeps: { exclude: [virtualId] } };
    },
    resolveId(id: string) {
      return id === virtualId ? resolvedId : null;
    },
    load(id: string) {
      return id === resolvedId ? 'export default {};' : null;
    },
  };
}

function localTailwindCss() {
  return {
    name: 'local-tailwind-css',
    enforce: 'pre' as const,    transform(code: string, id: string) {
      if (id.replace(/\\/g, '/').endsWith('/client/src/index.tsx')) {
        return code.replace("import './index.css';", "import './index.local.css';");
      }
      return null;
    },
    transformIndexHtml(html: string) {
      /* 本地构建没有平台注入，__platform__ 占位必须就地替换成空对象，否则 JSON.parse 会抛错 */
      return html
        .replace(/\{\{\{__platform__\}\}\}/g, '{}')
        .replace(
          '</head>',
          '  <link rel="stylesheet" href="/local-tailwind.css?v=list-ui-20261228d">\n  <link rel="stylesheet" href="/local-responsive.css?v=list-ui-20261228d">\n</head>',
        );
    },
  };
}

export default defineConfig({
  root: __dirname,
  publicDir: path.resolve(__dirname, 'client/public'),
  plugins: [localCapabilities(), react(), localTailwindCss()],
  /* 院徽等 300KB 以内的图片全部内联成 data URL：避免重新构建（--emptyOutDir）
     后旧哈希文件被删、老页面引用失效导致“院徽丢失/裂图”。 */
  build: {
    assetsInlineLimit: 300000,
  },
  define: {
    'process.env.CLIENT_BASE_PATH': JSON.stringify(''),
  },
  resolve: {
    alias: [
      { find: '@client', replacement: path.resolve(__dirname, 'client') },
      { find: '@shared', replacement: path.resolve(__dirname, 'shared') },
      { find: '@', replacement: path.resolve(__dirname, 'client/src') },
    ],
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': { target: 'http://127.0.0.1:3000', changeOrigin: true },
      '/hmEditor': { target: 'http://127.0.0.1:3071', changeOrigin: true },
      '/emr-assets': { target: 'http://127.0.0.1:3071', changeOrigin: true },
      '/signatures': { target: 'http://127.0.0.1:3000', changeOrigin: true },
      '/openapi': { target: 'http://127.0.0.1:3000', changeOrigin: true },
      '/spark': {
        target: 'https://4m9azbudyy6c0.doubaoapps.com',
        changeOrigin: true,
        secure: true,
        rewrite: (p: string) => p.replace(/^\/spark/, '/app/app_17g2wq2fxk3'),
      },
    },
  },
});


