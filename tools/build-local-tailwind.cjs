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
  /* tailwind-theme.css 里的 @theme inline 在本地静态编译链里不生效（.bg-popover / .bg-card /
     .bg-primary 这些语义色工具类根本不会被生成，导致下拉、弹层没有背景变透明），
     这里在主输入里再显式声明一份同样的映射，保证工具类一定生成。 */
  const themeTokens = [
    'background', 'foreground', 'card', 'card-foreground', 'popover', 'popover-foreground',
    'primary', 'primary-foreground', 'secondary', 'secondary-foreground', 'muted',
    'muted-foreground', 'accent', 'accent-foreground', 'info', 'info-foreground',
    'destructive', 'destructive-foreground', 'success', 'success-foreground',
    'warning', 'warning-foreground', 'border', 'input', 'ring',
    'chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5',
    'sidebar', 'sidebar-foreground', 'sidebar-primary', 'sidebar-primary-foreground',
    'sidebar-accent', 'sidebar-accent-foreground', 'sidebar-border', 'sidebar-ring',
  ];
  css += [
    '',
    '@theme inline {',
    ...themeTokens.map((t) => `  --color-${t}: var(--${t});`),
    '}',
    '',
  ].join('\n');
  const result = await postcss([
    atImport({ path: [path.resolve(root, 'client/src'), path.resolve(root, 'node_modules')] }),
    tailwind({ base: root }),
    autoprefixer(),
  ]).process(css, { from, to });
  /* Tailwind v4 的语义色 token（--color-input / --color-border / --button-outline 等）
     在本地静态编译里会丢：`var(--button-outline)` 变成无效值，边框回落到 currentColor，
     界面上就出现一串黑框。这里把主题变量整块补回，并显式给出 --color-* 映射，
     保证按钮/输入框边框都是浅灰。 */
  const themeSrc = fs.readFileSync(path.resolve(root, 'client/src/tailwind-theme.css'), 'utf8');
  const rootStart = themeSrc.indexOf(':root {');
  const themeRoot = themeSrc.slice(rootStart, themeSrc.indexOf('\n}', rootStart) + 2);
  const tokens = [
    'background', 'foreground', 'card', 'card-foreground', 'popover', 'popover-foreground',
    'primary', 'primary-foreground', 'secondary', 'secondary-foreground', 'muted',
    'muted-foreground', 'accent', 'accent-foreground', 'info', 'info-foreground',
    'destructive', 'destructive-foreground', 'success', 'success-foreground',
    'warning', 'warning-foreground', 'border', 'input', 'ring',
    'chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5',
    'sidebar', 'sidebar-foreground', 'sidebar-primary', 'sidebar-primary-foreground',
    'sidebar-accent', 'sidebar-accent-foreground', 'sidebar-border', 'sidebar-ring',
  ];
  const colorMap = tokens.map((t) => `  --color-${t}: var(--${t});`).join('\n');
  result.css += [
    '',
    '/* local-fixups: shadcn 主题变量（本地静态编译补丁） */',
    themeRoot,
    ':root {',
    colorMap,
    '  /* 相对色语法在旧内核里不支持，会退化成无效值导致黑框，这里给纯色兜底 */',
    '  --primary-border: hsl(221 83% 47%);',
    '  --secondary-border: hsl(220 14% 90%);',
    '  --destructive-border: hsl(2 84% 56%);',
    '  --accent-border: hsl(220 14% 90%);',
    '  --muted-border: hsl(220 14% 90%);',
    '  --button-outline: rgba(29, 45, 74, 0.16);',
    '  --badge-outline: rgba(29, 45, 74, 0.10);',
    '  --normal-bg: #ffffff;',
    '}',
    '@layer base {',
    '  /* v3 口径：未显式指定颜色的 border 工具类用浅灰，避免回落到 currentColor（黑框） */',
    '  *, ::after, ::before, ::backdrop, ::file-selector-button { border-color: hsl(220 14% 89%); }',
    '}',
    '@layer utilities {',
    '  .border-input { border-color: var(--input); }',
    '  .border-border { border-color: var(--border); }',
    '}',
    '',
  ].join('\n');
  fs.writeFileSync(to, result.css, 'utf8');
  console.log('written', to, result.css.length);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
