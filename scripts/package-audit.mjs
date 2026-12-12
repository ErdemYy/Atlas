import { readdir,readFile,stat } from 'node:fs/promises';
import { relative,join } from 'node:path';
import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
async function walk(base){
 const entries=await readdir(base,{withFileTypes:true});
 return (await Promise.all(entries.map(e=>e.isDirectory()?walk(join(base,e.name)):[join(base,e.name)]))).flat();
}
const list=await walk('dist');
const files=[];
for(const file of list){
 const key=relative('dist',file).replaceAll('\\','/');
 assert(/^(?:assets\/[^/]+\.(?:js|css|woff2)|data\/(?:countries|cities|places|world|world-detail|photo-index|flags-offline|population)\.json|data\/ODbL\.txt|flags\/(?:[a-z]{2}\.svg|LICENSE\.txt)|icons\/[^/]+\.(?:png|svg)|media\/(?:[a-z-]+\.(?:svg|webp|html)|DM-Sans-OFL|Fraunces-OFL)|apple-touch-icon(?:-180)?\.png|manifest\.webmanifest|index\.html|sw\.js|dependency-notices\.txt|_headers)$/.test(key),key);
 const size=(await stat(file)).size;
 assert(size<25*1024*1024,key);
 if(/\.(?:js|css|html|json|txt)$/.test(key)){
  const body=await readFile(file,'utf8');
  assert(!/(?:-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|(?:ghp|gho|github_pat)_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9_-]{24,}|test-parola-2026|Users[\\/]+Erdem)/.test(body),key);
 }
 files.push({file:key,bytes:size});
}
assert(files.length<=20000);
const html=await readFile('dist/index.html','utf8');
const tags=html.match(/<link[^>]+rel="apple-touch-icon"[^>]*>/g)??[];
assert.equal(tags.length,1);
const payload=tags[0].match(/href="data:image\/png;base64,([A-Za-z0-9+/=]+)"/)?.[1];
assert(payload,'Apple Touch Icon must be embedded in the production document.');
const icon=await readFile('dist/apple-touch-icon-180.png');
assert.deepEqual(Buffer.from(payload,'base64'),icon);
assert.deepEqual(icon,await readFile('dist/apple-touch-icon.png'));
const headers=await readFile('dist/_headers','utf8');
assert(/img-src[^;]*\bdata:/.test(headers),'CSP must allow inline image data.');
const sw=await readFile('dist/sw.js','utf8');
const cache=JSON.parse(sw.match(/^const CORE=(.*);$/m)[1]);
const flagPack=JSON.parse(await readFile('dist/data/flags-offline.json','utf8'));
assert.equal(Object.keys(flagPack).length,195);
assert(cache.includes('/data/flags-offline.json'));
assert(!cache.some(path=>path.startsWith('/flags/')&&path.endsWith('.svg')));
for(const [name,svg] of Object.entries(flagPack)){
 assert(/^[a-z]{2}\.svg$/.test(name));
 assert.equal(svg,await readFile('dist/flags/'+name,'utf8'));
}
const raw=new Map(files.map(x=>['/'+x.file,x.bytes]));
const startup=files.filter(x=>/^assets\/(index-|jsx-runtime-)/.test(x.file)&&x.file.endsWith('.js'));
const globe=files.filter(x=>/^assets\/(Globe-|three-)/.test(x.file));
const compressed=async entries=>(await Promise.all(entries.map(async e=>gzipSync(await readFile('dist/'+e.file)).length))).reduce((a,b)=>a+b,0);
console.log(JSON.stringify({assetCount:files.length,distBytes:files.reduce((n,f)=>n+f.bytes,0),largest:[...files].sort((a,b)=>b.bytes-a.bytes).slice(0,5),precacheCount:cache.length,precacheBytes:cache.reduce((n,p)=>n+(raw.get(p==='/'?'/index.html':p)??0),0),startupJs:startup.reduce((n,f)=>n+f.bytes,0),startupJsGzip:await compressed(startup),threeJs:globe.reduce((n,f)=>n+f.bytes,0),threeJsGzip:await compressed(globe),geography:files.filter(f=>f.file.startsWith('data/')||/earth-.+\.webp$/.test(f.file))},null,2));
