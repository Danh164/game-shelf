import { copyWeb } from './copy-web.mjs';
import { readFile, writeFile, copyFile } from 'node:fs/promises';
import { join } from 'node:path';
import { build } from 'esbuild';

const dest = await copyWeb('www');
const html = join(dest, 'index.html');
let source = await readFile(html, 'utf8');
if (!source.includes('</head>') || !source.includes('</body>')) throw new Error('Invalid library HTML');
source = source.replace('</head>', '<link rel="stylesheet" href="native.css">\n</head>')
  .replace('</body>', '<script src="native.js"></script>\n</body>');
await writeFile(html, source);
await copyFile(new URL('../mobile/native.css', import.meta.url), join(dest, 'native.css'));
await build({entryPoints:[new URL('../mobile/native.js',import.meta.url).pathname], outfile:join(dest,'native.js'), bundle:true, format:'iife', target:['safari16','chrome100'], minify:true});
console.log('Mobile bundle ready:',dest);
