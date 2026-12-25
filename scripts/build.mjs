import { build, transformSync } from 'esbuild'; import { readFileSync, writeFileSync, readdirSync } from 'fs'; import { createHash } from 'crypto'; import { resolve, dirname } from 'path';
const raw = { name: 'raw', setup(b) { b.onResolve({ filter: /\?raw$/ }, a => ({ path: resolve(dirname(a.importer), a.path.slice(0, -4)), namespace: 'raw' })); b.onLoad({ filter: /.*/, namespace: 'raw' }, a => ({ contents: transformSync(readFileSync(a.path, 'utf8'), { minify: true, charset: 'utf8', target: 'es2021' }).code, loader: 'text' })); } };
const h = createHash('sha256'); for (const d of ['src', 'web', 'data']) for (const f of readdirSync(d).sort()) h.update(readFileSync(`${d}/${f}`));
await build({ define: { BUILD: JSON.stringify(h.digest('hex').slice(0, 12)) }, entryPoints: ['src/worker.js'], bundle: true, minify: true, format: 'esm', target: 'es2022', outfile: 'dist/worker.js', loader: { '.html': 'text', '.css': 'text', '.png': 'binary', '.webp': 'binary' }, plugins: [raw], charset: 'utf8', legalComments: 'none' });
const f = JSON.parse(readFileSync('data/fares.json'));
writeFileSync('seed.sql', f.map(([a, b, s, v]) => `INSERT OR IGNORE INTO fares(a,b,service,cents) VALUES('${a}','${b}','${s}',${v * 100});`).join('\n') + '\n');
console.log('built', f.length, 'fares');
