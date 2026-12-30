import test from 'node:test';
import assert from 'node:assert/strict';
import {calculate,defaultFinance,installment,monthlyPay} from '../src/lib/finance';
import {blankContract,contractSchema,sampleContract,samplePromises} from '../src/lib/contract';
import {compare,risks} from '../src/lib/compare';
import {MAX_UPLOAD,validFile} from '../src/lib/upload';
import {gemini,ProviderError} from '../src/lib/gemini';

test('Rahim: migration investment, net savings and break-even',()=>{
 const result=calculate(defaultFinance);
 assert.equal(result.investment,550000);
 assert.equal(result.gross,39000);
 assert.equal(result.disposable,30800);
 assert.equal(result.recovery,18);
 assert.equal(result.net,189200);
});
test('loan principal is counted once and payments can outlast the contract',()=>{
 const result=calculate({...defaultFinance,loan:360000,repayment:36,duration:12});
 assert.equal(result.payment,10000);
 assert.equal(result.paymentsAfterContract,240000);
 assert.equal(result.interest,0);
 assert.equal(result.net,30800*12-550000);
 assert.ok(Math.abs(installment(100000,12,12)-8884.8788678)<0.001);
 assert.throws(()=>installment(5,0,0),RangeError);
});
test('zero or negative income and invalid duration/rates',()=>{
 assert.equal(calculate({...defaultFinance,salary:0}).recovery,null);
 assert.ok(calculate({...defaultFinance,salary:0}).disposable<0);
 assert.throws(()=>calculate({...defaultFinance,rate:0}),RangeError);
 assert.throws(()=>calculate({...defaultFinance,duration:1.5}),RangeError);
});
test('comparison distinguishes mismatch, match, absent and uncertain',()=>{
 const contract=sampleContract('rahim');
 const rows=compare(contract,samplePromises);
 assert.equal(rows[0].difference,-800);
 assert.equal(rows[0].percent,-40);
 assert.equal(rows[1].difference,4);
 assert.equal(rows[2].status,'matched');
 assert.equal(rows[3].status,'missing');
 contract.salary.status='uncertain';
 assert.equal(compare(contract,samplePromises)[0].status,'unverified');
 assert.equal(compare(blankContract(),samplePromises)[0].status,'missing');
});
test('currency and pay period normalize together with known rates',()=>{
 const contract=sampleContract('rahim');
 const promise={salary:'468000',currency:'BDT',period:'yearly'};
 assert.equal(monthlyPay(120,'weekly'),520);
 assert.equal(compare(contract,promise)[0].status,'unverified');
 assert.equal(compare(contract,promise,{BDT:1,SAR:32.5})[0].status,'matched');
});
test('uploaded file requires correct signature, MIME type and length',()=>{
 const pdf=new TextEncoder().encode('%PDF-1.7');
 assert.ok(validFile(pdf,'application/pdf'));
 assert.equal(validFile(pdf,'image/png'),false);
 assert.equal(validFile(pdf,'text/plain'),false);
 assert.equal(validFile(new Uint8Array(MAX_UPLOAD+1),'application/pdf'),false);
});
test('schema rejects fabricated missing values, missing evidence and malformed numerics',()=>{
 const contract=sampleContract('rahim');
 assert.ok(contractSchema.safeParse(contract).success);
 assert.equal(contractSchema.safeParse({}).success,false);
 assert.equal(contractSchema.safeParse({...contract,salary:{...contract.salary,quote:null}}).success,false);
 assert.equal(contractSchema.safeParse({...contract,food:{...contract.food,value:'free'}}).success,false);
 assert.equal(contractSchema.safeParse({...contract,hours:{...contract.hours,value:'40'}}).success,false);
});
test('provider rejects invalid structured responses',async context=>{
 context.mock.method(globalThis,'fetch',async()=>Response.json({candidates:[{content:{parts:[{text:'{}'}]}}]}));
 const previous=process.env.GEMINI_API_KEY;
 process.env.GEMINI_API_KEY='local-test-placeholder';
 try{await assert.rejects(gemini.extract(new Uint8Array(),'application/pdf'),(error:unknown)=>error instanceof ProviderError&&error.code==='invalid-response');}
 finally{if(previous===undefined)delete process.env.GEMINI_API_KEY;else process.env.GEMINI_API_KEY=previous;}
});
test('risk rules flag lower pay, extra hours, missing benefits and delayed recovery',()=>{
 const contract=sampleContract('rahim');
 const findings=risks(contract,compare(contract,samplePromises),25);
 for(const key of ['salary','hours','job','duration']) assert.ok(findings.some(finding=>finding.key===key&&finding.severity==='high'));
 assert.ok(findings.some(finding=>finding.key==='food'&&finding.reason==='missing'));
 assert.ok(findings.some(finding=>finding.key==='deductions'&&finding.reason==='review'));
});

test('provider sends synthetic inputs and accepts correctly structured terms',async context=>{
 const contract=sampleContract('rahim');
 const request=context.mock.method(globalThis,'fetch',async(_url:string,init:RequestInit)=>{
  const payload=JSON.parse(String(init.body));
  assert.equal(payload.contents[0].parts[1].inlineData.mimeType,'application/pdf');
  assert.equal(payload.generationConfig.responseMimeType,'application/json');
  return Response.json({candidates:[{content:{parts:[{text:JSON.stringify(contract)}]}}]});
 });
 const previous=process.env.GEMINI_API_KEY;
 process.env.GEMINI_API_KEY='local-test-placeholder';
 try{
  const extracted=await gemini.extract(new TextEncoder().encode('%PDF-1.7'),'application/pdf');
  assert.equal(extracted.salary.value,'1200');
  assert.equal(extracted.food.value,null);
  assert.equal(request.mock.callCount(),1);
 }finally{if(previous===undefined)delete process.env.GEMINI_API_KEY;else process.env.GEMINI_API_KEY=previous;}
});
