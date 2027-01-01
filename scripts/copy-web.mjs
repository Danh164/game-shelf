import { cp, mkdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
export async function copyWeb(name) {
  if (!['www','dist-web'].includes(name)) throw new Error('Invalid output directory');
  const dest = resolve(root, name);
  await rm(dest, {recursive:true, force:true});
  await mkdir(dest, {recursive:true});
  for (const entry of ['index.html','favicon.ico','assets']) {
    await cp(resolve(root,entry),resolve(dest,entry),{recursive:true});
  }
  return dest;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await copyWeb(process.argv[2] || 'dist-web');
}
