import { build, transformSync } from 'esbuild'; import { readFileSync, writeFileSync } from 'fs'; import { resolve, dirname } from 'path';
const raw = { name: 'raw', setup(b) { b.onResolve({ filter: /\?raw$/ }, a => ({ path: resolve(dirname(a.importer), a.path.slice(0, -4)), namespace: 'raw' })); b.onLoad({ filter: /.*/, namespace: 'raw' }, a => ({ contents: transformSync(readFileSync(a.path, 'utf8'), { minify: true, charset: 'utf8', target: 'es2021' }).code, loader: 'text' })); } };
await build({ entryPoints: ['src/worker.js'], bundle: true, minify: true, format: 'esm', target: 'es2022', outfile: 'dist/worker.js', loader: { '.html': 'text', '.css': 'text', '.png': 'binary', '.webp': 'binary' }, plugins: [raw], charset: 'utf8', legalComments: 'none' });
const f = JSON.parse(readFileSync('data/fares.json'));
writeFileSync('seed.sql', f.map(([a, b, s, v]) => `INSERT OR IGNORE INTO fares(a,b,service,cents) VALUES('${a}','${b}','${s}',${v * 100});`).join('\n') + '\n');
console.log('built', f.length, 'fares');
