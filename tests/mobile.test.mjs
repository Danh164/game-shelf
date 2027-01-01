import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
const root=new URL('../',import.meta.url);
const read=path=>readFile(new URL(path,root),'utf8');
test('library includes distinct playable games and their covers', async()=>{
  const html=await read('index.html');
  const ids=[...html.matchAll(/\{id:'([^']+)',title:/g)].map(m=>m[1]);
  assert.ok(ids.length>0);assert.equal(new Set(ids).size,ids.length);
  for(const id of ids)await access(new URL('assets/covers/'+id+'.webp',root));
});
test('mobile build preserves library and includes native bridge only in app bundle',async()=>{
  const result=spawnSync(process.execPath,['scripts/build-mobile.mjs'],{cwd:root,encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
  const html=await read('www/index.html'),original=await read('index.html');
  assert.equal(html.replace('<link rel="stylesheet" href="native.css">\n','').replace('<script src="native.js"></script>\n',''),original);
  assert.match(await read('www/native.js'),/backButton/);
  assert.match(await read('www/native.css'),/safe-area-inset-bottom/);
  for(const [,id] of original.matchAll(/\{id:'([^']+)',title:/g))await access(new URL('www/assets/covers/'+id+'.webp',root));
});
test('native config uses bundled local source with no external navigation grants',async()=>{
  const config=JSON.parse(await read('capacitor.config.json'));
  assert.equal(config.appId,'com.danh164.gameshelf');
  assert.equal(config.webDir,'www');
  assert.equal(config.server?.url,undefined);
  assert.equal(config.server?.allowNavigation,undefined);
});
