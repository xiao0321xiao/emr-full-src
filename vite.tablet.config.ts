import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import base from './vite.local.config';

/* 平板专用构建配置：
   与本地救急配置完全一致，仅两点不同：
   1) assetsInlineLimit 从 300000 降到 4096 —— 481 张医生签名图不再内联进 JS，
      改由 /assets/*.png 按需加载，主包从 ~14MB 降到几百 KB，平板首启不再长时间白屏；
   2) outDir 单独输出到 build-web-tablet，避免覆盖电脑端已在用的 web 目录。
   平板 APK 内 web 与 assets 同打包，图片文件不会缺失。 */
const baseConfig = (base as any).default ?? base;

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
    assetsInlineLimit: 4096,
    outDir: path.resolve(__dirname, 'build-web-tablet'),
    emptyOutDir: true,
  },
  define: baseConfig.define,
  resolve: baseConfig.resolve,
});
