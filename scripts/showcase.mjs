import { chromium } from 'playwright';
import { copyFile,mkdir,readFile,readdir,writeFile } from 'node:fs/promises';
const folder=process.env.ATLAS_EVIDENCE_DIR??'docs/reports/evidence/final-release';
const out='docs/showcase';
await mkdir(out,{recursive:true});
const logo=await readFile('public/icons/wordmark.svg','utf8');
const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:1440,height:940},deviceScaleFactor:1});
const img=async path=>'data:image/png;base64,'+(await readFile(path)).toString('base64');
const cover=await img(folder+'/desktop.png');
const mobile=await img(folder+'/discovery-home.png');
const detail=await img(folder+'/city-istanbul.png');
await page.setContent(`<!doctype html><html lang="tr"><style>
*{box-sizing:border-box}body{margin:0;background:#edf3f3;color:#142b38;font:22px Georgia,serif}
main{height:940px;padding:62px 70px;position:relative;overflow:hidden}
header svg{width:190px;height:auto}h1{font-size:76px;line-height:1.04;letter-spacing:-4px;font-weight:500;margin:22px 0 0}
.desktop{position:absolute;left:70px;top:295px;width:1000px;border:1px solid #c7d8dc;border-radius:25px;box-shadow:0 16px 48px #153e4930}
.phone{position:absolute;top:200px;width:250px;border:4px solid #fff;border-radius:22px;box-shadow:0 14px 35px #264d5150}
.phone.first{right:95px;top:153px}.phone.second{right:365px;top:337px;width:218px}
footer{position:absolute;bottom:27px;right:32px;color:#41616a;font:15px system-ui}
</style><main><header>${logo}<h1>Dünyayı Keşfet.</h1></header><img class="desktop" src="${cover}" alt="Atlas masaüstü arayüzü"><img class="phone first" src="${mobile}" alt="Atlas Keşfet mobil ekranı"><img class="phone second" src="${detail}" alt="Atlas İstanbul mobil ekranı"><footer>Atlas · Tarayıcı ekran görüntüleri</footer></main></html>`);
await page.locator('img').evaluateAll(images=>Promise.all(images.map(i=>i.decode())));
await page.screenshot({path:'.qa/atlas-hero.png'});
const refs=(await readdir('References')).filter(n=>n.endsWith('.png')).sort();
const [r1,r2]=await Promise.all(refs.map(r=>img('References/'+r)));
await page.setViewportSize({width:1540,height:825});
await page.setContent(`<style>body{margin:0;background:#f2f7f7;font:18px system-ui;color:#142b38}main{display:flex;align-items:flex-start;gap:14px;padding:20px}figure{margin:0}img{display:block;height:730px;width:auto;border-radius:10px;margin-top:10px}</style><main><figure>Referans 1<img src="${r1}"></figure><figure>Referans 2<img src="${r2}"></figure><figure>Atlas 390 × 844<img src="${mobile}"></figure></main>`);
await page.locator('img').evaluateAll(images=>Promise.all(images.map(i=>i.decode())));
await page.screenshot({path:folder+'/reference-comparison.png',fullPage:true});
await copyFile('public/icons/icon-512.png',out+'/app-icon.png');
await writeFile(out+'/README.md','# Atlas product imagery\n\nImages are from the working application in isolated Chromium contexts. Phone and tablet views are viewport emulations.\n');
await browser.close();
