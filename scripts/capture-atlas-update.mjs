import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const base=process.env.ATLAS_BASE_URL??'http://127.0.0.1:4189';
const output='docs/reports/evidence/v1.1.0';
await mkdir(output,{recursive:true});
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
async function shot(page,name){
  await page.evaluate(async()=>{
    await document.fonts.ready;
    await Promise.all(Array.from(document.images,image=>image.decode().catch(()=>{})));
  });
  await page.screenshot({path:output+'/'+name+'.png'});
}
try {
  await mobile.goto(base);
  await mobile.locator('canvas[data-ready=true]').waitFor({timeout:25000});
  await shot(mobile,'discovery-home');
  await mobile.goto(base+'/country/GR');
  await mobile.getByRole('heading',{name:'Yunanistan',exact:true}).waitFor();
  await shot(mobile,'santorini-cover');
  await mobile.goto(base+'/city/g745044');
  await mobile.getByText(/Galata ile Sarayburnu/).waitFor();
  await shot(mobile,'city-istanbul');
  await mobile.goto(base+'/country/TR');
  await mobile.getByLabel('Keşif durumum').selectOption('Ziyaret ettim');
  await mobile.goto(base+'/haritam');
  await mobile.getByRole('heading',{name:'Seyahat Haritam'}).waitFor();
  await mobile.locator('.geo-shape[data-status=visited]').first().waitFor();
  await shot(mobile,'travel-map');
  await mobile.getByRole('button',{name:'Harita katmanları'}).click();
  await mobile.getByRole('button',{name:'Sınırlar',exact:true}).click();
  await mobile.getByText('Sınır lejantı',{exact:false}).click();
  await mobile.locator('.atlas-boundary[data-boundary=disputed]').waitFor({state:'attached'});
  await shot(mobile,'boundaries-mobile');
  await mobile.goto(base+'/place/jatiluwih-terraces');
  await mobile.getByRole('heading',{name:'Jatiluwih Pirinç Terasları',exact:true}).waitFor();
  await shot(mobile,'jatiluwih-cover');
  const desktop=await browser.newPage({viewport:{width:1440,height:900}});
  await desktop.goto(base);
  await desktop.locator('canvas[data-ready=true]').waitFor({timeout:25000});
  await shot(desktop,'desktop');
  await desktop.getByRole('button',{name:'Harita katmanları'}).click();
  await desktop.getByRole('button',{name:'Sınırlar',exact:true}).click();
  await desktop.getByText('Sınır lejantı',{exact:false}).click();
  await desktop.locator('canvas[data-ready=true]').waitFor({timeout:25000});
  await shot(desktop,'boundaries');
}finally{await browser.close();}
