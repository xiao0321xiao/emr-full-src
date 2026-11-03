import path from 'path';
import { defineConfig } from '@lark-apaas/coding-preset-vite-react';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'client/src'),
    },
  },
  build: {
    minify: 'esbuild',
    cssCodeSplit: true,
    sourcemap: false,
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks(id: string): string {
          // 把 node_modules 中的大依赖单独拆包
          if (id.includes('node_modules')) {
            if (
              id.includes('react') ||
              id.includes('react-dom') ||
              id.includes('react-router-dom') ||
              id.includes('scheduler')
            ) {
              return 'react-vendor';
            }
            if (
              id.includes('echarts') ||
              id.includes('echarts-for-react') ||
              id.includes('zrender')
            ) {
              return 'echarts-vendor';
            }
            if (
              id.includes('antd') ||
              id.includes('@ant-design') ||
              id.includes('rc-')
            ) {
              return 'antd-vendor';
            }
            if (
              id.includes('dayjs') ||
              id.includes('lodash') ||
              id.includes('clsx')
            ) {
              return 'utils-vendor';
            }
            if (
              id.includes('html2canvas') ||
              id.includes('jspdf') ||
              id.includes('docx')
            ) {
              return 'export-vendor';
            }
            if (id.includes('lucide-react')) {
              return 'icons-vendor';
            }
            // 其他 node_modules 统一进 vendor
            return 'vendor';
          }
          // 数据字典文件单独拆包（按需加载用）
          if (id.includes('/client/src/data/')) {
            if (
              id.includes('scales') ||
              id.includes('scales-meta') ||
              id.includes('scales-full')
            ) {
              return 'data-scales';
            }
            if (id.includes('diagnosis') || id.includes('icd')) {
              return 'data-diagnosis';
            }
            if (id.includes('drug') || id.includes('medication')) {
              return 'data-drugs';
            }
            if (
              id.includes('exam') ||
              id.includes('treatment') ||
              id.includes('charge')
            ) {
              return 'data-exam';
            }
            if (id.includes('surgery') || id.includes('operation')) {
              return 'data-surgery';
            }
            if (
              id.includes('encyclopedia') ||
              id.includes('disease')
            ) {
              return 'data-encyclopedia';
            }
            return 'data-other';
          }
          // 组件库单独拆包
          if (id.includes('/client/src/components/ui/')) {
            return 'ui-components';
          }
          if (id.includes('/client/src/components/business-ui/')) {
            return 'business-ui';
          }
          return 'app';
        },
      },
    },
  },
});
