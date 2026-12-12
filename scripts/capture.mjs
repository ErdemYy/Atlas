import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
const base=process.env.ATLAS_BASE_URL??'http://127.0.0.1:4189';
const folder=process.env.ATLAS_EVIDENCE_DIR??'docs/reports/evidence/final-release';
await mkdir(folder,{recursive:true});
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
const shots={'discovery-home':'/','country-turkiye':'/country/TR','country-japan':'/country/JP','city-istanbul':'/city/g745044','place-detail':'/place/ayasofya','travel-map':'/haritam','routes':'/rotalar','route-detail':'/rota/atlas-1','create-route':'/rota/yeni','profile':'/profil','globe-settings':'/ayarlar','data-management':'/veriler','discovery-statistics':'/ilerleme','geography-quiz':'/quiz','travel-journal':'/gunluk','personal-collection':'/koleksiyonlar','onboarding':'/basla'};
for(const [name,path] of Object.entries(shots)){
 await page.goto(base+path);
 await page.locator('main h1').first().waitFor();
 await page.evaluate(()=>document.fonts.ready);
 if(path==='/'||path==='/basla')await page.locator('canvas[data-ready=true], .fallback-label').first().waitFor({timeout:18000}).catch(()=>{});
 await page.waitForTimeout(path==='/'?500:190);
 await page.screenshot({path:folder+'/'+name+'.png'});
}
await page.goto(base+'/');
await page.getByRole('textbox',{name:'Ülke, şehir veya yer ara'}).fill('Istanbul');
await page.screenshot({path:folder+'/search-results.png'});
for(const [name,width,height,touch] of [['desktop',1440,900,false],['ipad-portrait',820,1180,true],['ipad-landscape',1180,820,true],['android-phone',412,915,true],['android-tablet',768,1024,true]]){
 const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:touch,hasTouch:touch});
 const screen=await context.newPage();await screen.goto(base);await screen.locator('main h1').first().waitFor();await screen.locator('canvas[data-ready=true], .fallback-label').first().waitFor({timeout:18000});
 await screen.screenshot({path:folder+'/'+name+'.png'});await context.close();
}
await browser.close();
