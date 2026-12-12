import { expect,test } from '@playwright/test';
test('Three.js raycast and lost-context recovery',async({page},testInfo)=>{
 test.skip(testInfo.project.name!=='chromium','Software WebGL configured in Chromium');
 await page.goto('/');
 const canvas=page.locator('canvas[aria-label="Etkileşimli üç boyutlu Dünya"]');
 await expect(canvas).toBeVisible();
 await canvas.click({position:{x:Math.floor((await canvas.boundingBox())!.width/2),y:Math.floor((await canvas.boundingBox())!.height/2)}});
 await expect(page.getByRole('link',{name:'Ülkeyi Keşfet'})).toBeVisible();
 await page.getByRole('button',{name:'Seçimi kapat'}).click();
 await canvas.evaluate(c=>c.dispatchEvent(new Event('webglcontextlost',{cancelable:true})));
 await expect(page.getByText('2D harita etkin')).toBeVisible();
});
test('local collection, photo journal and quiz history',async({page},testInfo)=>{
 test.skip(testInfo.project.name!=='chromium','Full personal workflow runs in Chromium');
 await page.goto('/koleksiyonlar');
 await page.getByRole('button',{name:'Yeni Koleksiyon'}).click();
 await page.getByLabel('Koleksiyon adı').fill('Ege koleksiyonu');
 await page.getByLabel('Destinasyon ekle').selectOption('country:TR');
 await page.getByRole('button',{name:'Koleksiyonu Kaydet'}).click();
 await expect(page.getByRole('heading',{name:'Ege koleksiyonu'})).toBeVisible();
 await page.goto('/gunluk');
 await page.getByRole('button',{name:'Anı Ekle'}).click();
 await page.getByLabel('Başlık').fill('Atlas test anısı');
 await page.getByLabel('Fotoğraflar',{exact:true}).setInputFiles('public/media/cappadocia.webp');
 await page.getByRole('button',{name:'Kaydet',exact:true}).click();
 await expect(page.getByRole('img',{name:'Kişisel seyahat fotoğrafı'})).toBeVisible();
 await page.reload();
 await expect(page.getByRole('heading',{name:'Atlas test anısı'})).toBeVisible();
 await page.goto('/quiz');
 await page.getByRole('button',{name:'Başkent Testi'}).click();
 for(let i=0;i<5;i++){
  await page.locator('.quiz-options button').first().click();
  await page.getByRole('button',{name:i===4?'Sonucu Gör':'Sonraki Soru'}).click();
 }
 await expect(page.getByRole('heading',{name:'Test Tamamlandı'})).toBeVisible();
});
