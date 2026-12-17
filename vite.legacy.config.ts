import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/* 老内核兼容构建：输出单文件 IIFE 传统脚本（不带 type="module"），
   供 Android WebView 内核较老、不支持 ES Module 的平板使用。
   其余参数与平板专用构建一致（签名图不内联，单独按需读取）。 */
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
    enforce: 'pre' as const,
    transform(code: string, id: string) {
      if (id.replace(/\\/g, '/').endsWith('/client/src/index.tsx')) {
        return code.replace("import './index.css';", "import './index.local.css';");
      }
      return null;
    },
    transformIndexHtml(html: string) {
      return html
        .replace(/\{\{\{__platform__\}\}\}/g, '{}')
        .replace(
          '</head>',
          '  <link rel="stylesheet" href="/local-tailwind.css?v=list-ui-20261204a">\n  <link rel="stylesheet" href="/local-responsive.css?v=list-ui-20261204a">\n</head>',
        );
    },
  };
}

export default defineConfig({
  root: __dirname,
  publicDir: path.resolve(__dirname, 'client/public'),
  plugins: [localCapabilities(), react(), localTailwindCss()],
  build: {
    target: 'es2015',
    assetsInlineLimit: 4096,
    outDir: path.resolve(__dirname, 'build-web-legacy'),
    emptyOutDir: true,
    modulePreload: false,
    rollupOptions: {
      output: {
        format: 'iife',
        inlineDynamicImports: true,
      },
    },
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
});
