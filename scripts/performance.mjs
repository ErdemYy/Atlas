import { chromium } from 'playwright';
const base=process.env.ATLAS_BASE_URL??'http://127.0.0.1:4189';
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const context=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1});
await context.addInitScript(()=>{
  window.atlasMeasurements={draws:0,frames:0,last:0};
  const prototype=WebGL2RenderingContext.prototype;
  for(const name of ['drawArrays','drawElements']){
    const original=prototype[name];
    prototype[name]=function(...args){
      window.atlasMeasurements.draws++;
      return Reflect.apply(original,this,args);
    };
  }
  const clear=prototype.clear;
  prototype.clear=function(...args){
    window.atlasMeasurements.frames++;
    return Reflect.apply(clear,this,args);
  };
});
const page=await context.newPage();
await page.goto(base);
await page.locator('canvas[data-ready=true]').waitFor({timeout:20000});
const start=await page.evaluate(()=>({readyMs:Math.round(performance.now()),networkBytes:Math.round(performance.getEntriesByType('resource').reduce((n,r)=>n+(r.transferSize??0),0)),draws:window.atlasMeasurements.draws}));
const snapshot=()=>page.evaluate(()=>({...window.atlasMeasurements,time:performance.now()}));
const quiet=await snapshot();
await page.waitForTimeout(1200);
const quietEnd=await snapshot();
await page.getByRole('button',{name:'Otomatik dönüşü başlat'}).click();
await page.waitForTimeout(400);
const active=await snapshot();
await page.waitForTimeout(2800);
const activeEnd=await snapshot();
await page.getByRole('button',{name:'Harita katmanları'}).click();
await page.getByRole('button',{name:'Şehirler',exact:true}).last().click();
await page.waitForTimeout(400);
const dense=await snapshot();
await page.waitForTimeout(2000);
const denseEnd=await snapshot();
await page.getByRole('link',{name:'Profil',exact:true}).first().click();
await page.getByRole('heading',{name:'Profilim',exact:true}).waitFor();
await page.locator('canvas').waitFor({state:'detached'});
const away=await snapshot();
await page.waitForTimeout(1200);
const awayEnd=await snapshot();
const cache=await page.evaluate(async()=>{
 await navigator.serviceWorker.ready;
 const names=await caches.keys(),total={};
 for(const name of names){
  const cache=await caches.open(name);let bytes=0;
  for(const key of await cache.keys())bytes+=(await (await cache.match(key)).arrayBuffer()).byteLength;
  total[name]=bytes;
 }
 return total;
});
const fallback=await browser.newPage({viewport:{width:1440,height:900}});
await fallback.addInitScript(()=>{
 const org=HTMLCanvasElement.prototype.getContext;
 HTMLCanvasElement.prototype.getContext=function(type,...params){return type.startsWith('webgl')?null:Reflect.apply(org,this,[type,...params]);};
});
await fallback.goto(base);
await fallback.getByText('2D harita etkin').waitFor();
const fallbackStats=await fallback.evaluate(()=>({readyMs:Math.round(performance.now()),visibleShapes:document.querySelectorAll('.geo-shape').length}));
const fps=(a,b)=>Number(((b.frames-a.frames)/(b.time-a.time)*1000).toFixed(1));
console.log(JSON.stringify({environment:'Chromium Windows, 1440x900 CSS px, DPR 1, ANGLE SwiftShader software WebGL',start,quietDraws:quietEnd.draws-quiet.draws,autoRenderFramesPerSecond:fps(active,activeEnd),capitalLayerRenderFramesPerSecond:fps(dense,denseEnd),drawsAfterLeaving:awayEnd.draws-away.draws,fallback:fallbackStats,cache},null,2));
await browser.close();
