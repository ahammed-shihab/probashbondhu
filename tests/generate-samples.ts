import {chromium} from '@playwright/test';
import {sampleClauses,samples} from '../src/lib/contract';

const browser=await chromium.launch({headless:true,executablePath:process.env.PB_CHROMIUM_EXECUTABLE});
try{
 const page=await browser.newPage();
 for(const sample of samples){
  const rtl=sample.lang==='ar';
  const title=rtl?'عقد عمل تجريبي':'Sample Employment Contract';
  const note=rtl?'وثيقة خيالية للتدريب فقط. لا تستخدم للتوظيف.':'Fictional training document for ProbashBondhu. Do not use for recruitment.';
  const clauses=Object.values(sampleClauses[sample.id]).map(([,quote])=>'<li>'+quote+'</li>').join('');
  await page.setContent(`<!doctype html><html lang="${sample.lang}"><head><meta charset="UTF-8"><title>${title}</title>
  <style>body{font:17px/1.75 "FreeSerif",serif;color:#243b33;margin:0}header{padding:5px 0 15px;border-bottom:2px solid #135c4c;margin-bottom:20px}h1{font-size:30px;margin:0;color:#135c4c}p{margin:6px 0}li{margin:8px 0}small{font:14px sans-serif;color:#135c4c}</style>
  </head><body dir="${rtl?'rtl':'ltr'}"><header><small>ProbashBondhu · SYNTHETIC SAMPLE</small><h1>${title}</h1><p>${note}</p></header><ol>${clauses}</ol></body></html>`);
  await page.pdf({path:'public/samples/'+sample.id+'.pdf',format:'A4',printBackground:true,margin:{top:'19mm',bottom:'19mm',left:'20mm',right:'20mm'}});
 }
}finally{await browser.close();}
