import { expect,test } from '@playwright/test';

test('Apple shortcut declares a single decodable 180px RGB PNG with a root fallback',async({page,request})=>{
  const response=await page.goto('/country/TR');
  const touchIcon=page.locator('head link[rel="apple-touch-icon"]');
  await expect(touchIcon).toHaveCount(1);
  const href=await touchIcon.getAttribute('href');
  expect(href).toMatch(/^data:image\/png;base64,/);
  await expect(touchIcon).toHaveAttribute('sizes','180x180');
  const bytes=Buffer.from(href!.split(',')[1],'base64');
  expect(bytes.subarray(0,8)).toEqual(Buffer.from([137,80,78,71,13,10,26,10]));
  expect([bytes.readUInt32BE(16),bytes.readUInt32BE(20),bytes[24],bytes[25]]).toEqual([180,180,8,2]);
  const root=await request.get('/apple-touch-icon.png');
  expect(root.ok()).toBe(true);
  expect(root.headers()['content-type']).toMatch(/^image\/png/);
  expect(await root.body()).toEqual(bytes);
  const csp=response?.headers()['content-security-policy'];
  if(process.env.ATLAS_BASE_URL?.startsWith('https:'))expect(csp).toMatch(/img-src[^;]*\bdata:/);
  expect(await page.evaluate(async(uri)=>{
    const image=new Image();
    image.src=uri;
    await image.decode();
    return [image.naturalWidth,image.naturalHeight];
  },href!)).toEqual([180,180]);
  const manifest=await (await request.get('/manifest.webmanifest')).json();
  expect(manifest.icons).toHaveLength(4);
  expect(manifest.icons.every((icon:{src:string;type:string})=>icon.type==='image/png'&&icon.src.endsWith('.png'))).toBe(true);
});

test('country editorial, local licensed cover and source-based city context are readable',async({page})=>{
  await page.goto('/country/GR');
  await expect(page.getByText(/dağlık ana karası/)).toBeVisible();
  await expect(page.getByText('Atina',{exact:true})).toBeVisible();
  await expect(page.getByText('Yunanca',{exact:true})).toBeVisible();
  const santorini=page.getByRole('img',{name:'Santorini, Oia'});
  await expect(santorini).toBeVisible();
  await expect.poll(()=>santorini.evaluate(image=>(image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await page.getByRole('button',{name:'Keşfedilecek Yerler'}).click();
  await expect(page.getByText('Santorini, Oia',{exact:true}).first()).toBeVisible();
  await page.goto('/city/g745044');
  await expect(page.getByText(/Galata ile Sarayburnu/)).toBeVisible();
  await expect(page.getByText('Atlas şehir rehberi',{exact:false})).toBeVisible();
});

test('detailed boundaries identify distinct line types and stay available offline',async({page,context})=>{
  test.setTimeout(100_000);
  await page.goto('/haritam');
  await page.getByRole('button',{name:'Harita katmanları'}).click();
  await page.getByRole('button',{name:'Sınırlar',exact:true}).click();
  const claim=page.locator('.atlas-boundary[data-boundary=claim]');
  await expect(claim).toHaveAttribute('d',/^M/,{timeout:45000});
  await expect(page.locator('.atlas-boundary[data-boundary=disputed]')).toHaveAttribute('d',/^M/);
  await page.getByText('Sınır lejantı',{exact:false}).click();
  await expect(page.getByText('Ayrı toprak iddiası çizgisi',{exact:true})).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller),{timeout:30000}).toBe(true);
  await context.setOffline(true);
  await page.goto('/haritam');
  await page.getByRole('button',{name:'Harita katmanları'}).click();
  await page.getByRole('button',{name:'Sınırlar',exact:true}).click();
  await expect(claim).toHaveAttribute('d',/^M/);
  const flag=await page.evaluate(async()=>{
    const response=await fetch('/flags/tr.svg');
    return [response.ok,response.headers.get('content-type'),(await response.text()).startsWith('<svg')];
  });
  expect(flag).toEqual([true,'image/svg+xml; charset=utf-8',true]);
});
