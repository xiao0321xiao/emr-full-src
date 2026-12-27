/* 重新编译本地静态 Tailwind 样式表（vite.local 不走 Tailwind 插件，靠这份静态 CSS） */
const fs = require('fs');
const path = require('path');
const postcss = require('postcss');
const atImport = require('postcss-import');
const tailwind = require('@tailwindcss/postcss');
const autoprefixer = require('autoprefixer');

(async () => {
  const root = path.resolve(__dirname, '..');
  const from = path.resolve(root, 'client/src/index.css');
  const to = path.resolve(root, 'client/public/local-tailwind.css');
  let css = fs.readFileSync(from, 'utf8');
  // 平台样式包（@lark-apaas/client-toolkit）里带 tailwind 指令，postcss-import 无法解析，本地构建不需要
  css = css
    .replace(/@import\s+['"]@lark-apaas\/client-toolkit\/lib\/index\.css['"];?/, '')
    .replace(/@import\s+['"]tw-animate-css['"];?/, '');
  // 显式声明扫描范围，避免 v4 自动探测漏掉业务代码里的任意值类名
  css = css.replace(
    /@import\s+['"]tailwindcss['"];?/,
    "@import 'tailwindcss';\n@source './client/src';\n@source './index.html';",
  );
  const result = await postcss([
    atImport({ path: [path.resolve(root, 'client/src'), path.resolve(root, 'node_modules')] }),
    tailwind({ base: root }),
    autoprefixer(),
  ]).process(css, { from, to });
  fs.writeFileSync(to, result.css, 'utf8');
  console.log('written', to, result.css.length);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
