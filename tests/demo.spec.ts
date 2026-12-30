import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';

test('Bangla defaults, switch persists, and first keyboard tab reaches skip link',async({page})=>{
 await page.goto('/');
 await expect(page.locator('html')).toHaveAttribute('lang','bn');
 await page.keyboard.press('Tab');
 await expect(page.getByRole('link',{name:'মূল বিষয়বস্তু / Main content'})).toBeFocused();
 await page.getByRole('button',{name:'Switch to English'}).click();
 await expect(page.getByRole('heading',{level:1})).toContainText('Know your contract');
 await page.reload();
 await expect(page.locator('html')).toHaveAttribute('lang','en');
 await page.getByRole('button',{name:'বাংলায় পরিবর্তন করুন'}).click();
 await expect(page.getByRole('heading',{level:1})).toContainText('চুক্তি বুঝে নিন');
});

test('sample analysis, evidence, finance and Bangla PDF download',async({page},info)=>{
 const errors:string[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByRole('link',{name:'নমুনা চুক্তি দিয়ে দেখুন'}).click();
 await page.getByText('রহিমের চুক্তি',{exact:true}).locator('..').getByRole('button',{name:'নমুনা চালান'}).click();
 await expect(page).toHaveURL(/analyze\/review$/);
 await expect(page.getByLabel('মূল বেতন')).toHaveValue('1200');
 await page.getByRole('button',{name:'প্রতিশ্রুতিতে যান'}).click();
 await page.getByRole('button',{name:'শর্ত তুলনা করুন'}).click();
 await expect(page.getByRole('table')).toBeVisible();
 await expect(page.locator('.comparison-row .status.mismatch')).toHaveCount(3);
 await expect(page.locator('.comparison-row .status.missing')).toHaveCount(1);
 await page.getByText('ব্যাখ্যা ও প্রমাণ',{exact:true}).first().click();
 await expect(page.getByRole('table').getByText('الأجر الأساسي: ١٢٠٠ ريال سعودي شهرياً.')).toBeVisible();
 await page.getByRole('link',{name:'আর্থিক প্রভাব হিসাব করুন'}).click();
 await expect(page.getByLabel('মাসিক বেতন',{exact:true})).toHaveValue('1200');
 await page.getByRole('button',{name:'যাচাইয়ে হিসাব যোগ করুন'}).click();
 await expect(page.getByRole('status').filter({hasText:'যোগ হয়েছে'})).toBeVisible();
 await page.getByRole('link',{name:'প্রতিবেদন খুলুন'}).click();
 await expect(page.getByRole('heading',{name:'চাকরির চুক্তি বিশ্লেষণ'})).toBeVisible();
 const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'পিডিএফ ডাউনলোড'}).click()]);
 const name=info.outputPath('bangla-report.pdf');
 await download.saveAs(name);
 const bytes=await readFile(name);
 expect(bytes.subarray(0,5).toString()).toBe('%PDF-');
 expect(bytes.byteLength).toBeGreaterThan(20000);
 expect(errors).toEqual([]);
});

test('upload failure offers retry, removal and manual workflow',async({page,request})=>{
 await page.goto('/analyze?sample=rahim');
 await page.getByText('রহিমের চুক্তি',{exact:true}).locator('..').getByRole('button',{name:'এআই-তে দিন'}).click();
 await expect(page.getByRole('link',{name:/rahim.pdf/})).toBeVisible();
 await page.getByRole('checkbox').check();
 await page.getByRole('button',{name:'শর্ত বের করুন'}).click();
 await expect(page.getByRole('alert').filter({hasText:'এই সংস্করণে'})).toBeVisible();
 await expect(page.getByRole('button',{name:'আবার যাচাই করুন'})).toBeEnabled();
 await page.getByRole('button',{name:'ফাইল সরান'}).click();
 await expect(page.getByRole('link',{name:/rahim.pdf/})).toHaveCount(0);
 await page.getByRole('button',{name:'নিজে শর্ত লিখুন'}).click();
 await page.getByLabel('মূল বেতন').fill('১২০০');
 await expect(page.getByLabel('মূল বেতন')).toHaveValue('1200');
 const wrong=await request.post('/api/analyze',{multipart:{consent:'true',contract:{name:'fake.pdf',mimeType:'application/pdf',buffer:Buffer.from('not a PDF')}}});
 expect(wrong.status()).toBe(400);
});

for(const width of [320,375,390,768,1024,1440]){
 test('no horizontal overflow at '+width,async({page})=>{
  await page.setViewportSize({width,height:900});
  for(const route of ['/','/analyze','/calculator','/help','/docs','/privacy','/report','/analyze/review','/analyze/promises','/analyze/results']){
   const response=await page.goto(route);
   expect(response?.status(),route).toBe(200);
   await expect(page.getByRole('heading',{level:1}).first()).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth),route).toBeLessThanOrEqual(width);
  }
 });
}
