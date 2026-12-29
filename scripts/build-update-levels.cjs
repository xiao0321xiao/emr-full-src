const path = require('path');
const esbuild = require('D:/EMR/sync-cloud/repo/node_modules/esbuild');

const root = path.resolve(__dirname, '..');
esbuild.build({
  entryPoints: [path.join(root, 'scripts/update-record-levels.mjs')],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  target: 'node18',
  alias: { '@client': path.join(root, 'client') },
  outfile: path.join(root, 'tmp/update-levels.cjs'),
  nodePaths: ['D:/EMR/sync-cloud/repo/node_modules'],
  logLevel: 'info',
}).catch((e) => { console.error(e); process.exit(1); });
