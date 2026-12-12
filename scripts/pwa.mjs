import './notices.mjs';
import { readdir,readFile,writeFile,unlink } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const pkg=JSON.parse(await readFile('package.json','utf8'));
const manifest=JSON.parse(await readFile('dist/.vite/manifest.json','utf8'));
const flagPack='/data/flags-offline.json';
const flags=(await readdir('dist/flags')).filter(name=>/^[a-z]{2}\.svg$/.test(name));
const flagEntries=await Promise.all(flags.map(async name=>[name,await readFile('dist/flags/'+name,'utf8')]));
await writeFile('dist'+flagPack,JSON.stringify(Object.fromEntries(flagEntries)));
const resources=new Set(['/', '/apple-touch-icon.png','/apple-touch-icon-180.png', '/manifest.webmanifest','/data/countries.json','/data/cities.json','/data/places.json','/data/world.json','/data/world-detail.json','/data/photo-index.json',flagPack,'/flags/LICENSE.txt','/media/neutral.svg','/media/earth-color.webp','/media/earth-atlas.webp','/media/credits.html','/dependency-notices.txt']);
for(const item of Object.values(manifest))for(const path of [item.file,...(item.css??[]),...(item.assets??[])])resources.add('/'+path);
for(const file of await readdir('dist/icons'))resources.add('/icons/'+file);
for(const file of await readdir('dist/assets'))if(file.endsWith('.woff2'))resources.add('/assets/'+file);
const hash=createHash('sha256');
for(const file of resources)hash.update(await readFile('dist'+(file==='/'?'/index.html':file)));
const version=pkg.version+'-'+hash.digest('hex').slice(0,12);
const worker=`const CACHE='atlas-shell-${version}', PHOTOS='atlas-photos-v1', FLAG_PACK='${flagPack}';
const CORE=${JSON.stringify([...resources])};
let flagData;
async function readFlags() {
 const cache=await caches.open(CACHE);
 const response=await cache.match(FLAG_PACK);
 if(!response)return {};
 return response.json();
}
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE))));
self.addEventListener('message',e=>{if(e.data==='ATLAS_UPDATE')e.waitUntil(self.skipWaiting());});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin||url.pathname==='/sw.js')return;
 const path=url.pathname;
 if(/^\\/flags\\/[a-z]{2}\\.svg$/.test(path)){
   e.respondWith((flagData??=readFlags().catch(()=>{flagData=undefined;return {};})).then(flags=>{
     const svg=flags[path.slice(7)];
     return svg?new Response(svg,{headers:{'Content-Type':'image/svg+xml; charset=utf-8','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; sandbox"}}):fetch(req);
   }));
   return;
 }
 if(req.mode==='navigate'){
   e.respondWith(caches.open(CACHE).then(c=>c.match('/')).then(r=>r||fetch(req)));
   return;
 }
 if(CORE.includes(path)){
   e.respondWith(caches.open(CACHE).then(c=>c.match(path)).then(r=>r||fetch(req)));
   return;
 }
 if(path.startsWith('/assets/')){
   e.respondWith(caches.match(req).then(r=>r||fetch(req)));
   return;
 }
 if(path.startsWith('/media/')&&path.endsWith('.webp')){
   e.respondWith(caches.open(PHOTOS).then(async c=>{
     const hit=await c.match(req);if(hit)return hit;
     try{const response=await fetch(req);if(response.ok&&response.headers.get('content-type')?.startsWith('image/')){await c.put(req,response.clone());const keys=await c.keys();if(keys.length>36)await c.delete(keys[0]);}return response;}
     catch{return (await caches.open(CACHE)).match('/media/neutral.svg');}
   }));
 }
});`;
await writeFile('dist/sw.js',worker);
await unlink('dist/.vite/manifest.json');
console.log('Atlas worker',version,resources.size,'precache entries');
