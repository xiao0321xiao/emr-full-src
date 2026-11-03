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
