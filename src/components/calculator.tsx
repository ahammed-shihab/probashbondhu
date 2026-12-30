'use client';
import {useState} from 'react';
import {Area,Bar,BarChart,CartesianGrid,Legend,Line,ComposedChart,ReferenceLine,ResponsiveContainer,Tooltip,XAxis,YAxis} from 'recharts';
import {ArrowRight} from 'lucide-react';
import {calculate,defaultFinance,financeLabels,initialKeys,monthlyKeys,type FinanceInput,type FinanceKey} from '../lib/finance';
import {currencies} from '../lib/contract';
import {compare} from '../lib/compare';
import {useAnalysis,useLocale,updateAnalysis} from './state';
import {Action,Money,PageTitle} from './ui';
import {BilingualNumber} from './workflow-controls';
import {contractFinance} from './workflow';

export const financialMetrics=[
 ['investment',['Migration investment','অভিবাসন ব্যয়']],
 ['gross',['Monthly gross salary','মাসিক মোট বেতন']],
 ['living',['Monthly living expenses','মাসিক জীবনযাত্রার ব্যয়']],
 ['payment',['Monthly loan payment','মাসিক ঋণের কিস্তি']],
 ['disposable',['Monthly disposable income','মাসে হাতে থাকবে']],
 ['interest',['Total loan interest','ঋণের মোট সুদ']],
 ['total',['Contract gross earnings','চুক্তির মোট আয়']],
 ['savings',['Savings before migration costs','অভিবাসন ব্যয়ের আগের সঞ্চয়']],
 ['net',['Estimated net benefit','আনুমানিক নিট লাভ']],
 ['paymentsAfterContract',['Payments after contract ends','চুক্তি শেষে বাকি কিস্তি']],
] as const;
export const assumptions=['Illustrative values are editable. Earnings assume constant pay, exchange rates and living costs, with no unentered deductions. Break-even uses migration costs plus full loan interest. Net benefit includes all loan interest, including interest after the contract. Loan principal is financing for those costs.','নমুনা মান বদলাতে পারবেন। বেতন, বিনিময় হার ও জীবনযাত্রার ব্যয় স্থির ধরা হয়েছে। লিখিত ইনপুটের বাইরের কর্তন ধরা হয়নি। খরচ ওঠার হিসাবে অভিবাসন ব্যয় ও ঋণের পুরো সুদ যোগ করা হয়েছে। নিট লাভে চুক্তির পরের সুদও ধরা হয়েছে। ঋণের মূল টাকা খরচ মেটানোর উৎস।'] as const;
export function Calculator({linked}:{linked:boolean}){
 const data=useAnalysis();
 return <CalculatorForm key={linked&&data?data.date:'standalone'} linked={linked}/>;
}
function CalculatorForm({linked}:{linked:boolean}){
 const {t,lang}=useLocale();const analysis=useAnalysis();const data=linked?analysis:null;
 const source=data?contractFinance(data):null;
 const blank=Object.fromEntries(Object.keys(defaultFinance).map(key=>[key,''])) as Record<FinanceKey,string>;
 const [code,setCode]=useState<string>(source?.code??(data?'':'SAR'));
 const [country,setCountry]=useState(data?.contract.country.value??(data?'':'Saudi Arabia'));
 const [form,setForm]=useState<Record<FinanceKey,string>>(()=>{
  const start=data?.costs??(!data?defaultFinance:null);
  if(!start) return {...blank,salary:source?.salary?.toString()??'',rate:data?.rates[source?.code??'']?.toString()??'',duration:data?.contract.duration.value??''};
  const values=Object.fromEntries(Object.entries(start).map(([key,value])=>[key,String(value)])) as Record<FinanceKey,string>;
  if(data?.mode==='sample' && source?.salary!==null && source?.salary!==undefined && !data.costsApplied) values.salary=String(source.salary);
  return values;
 });
 const [saved,setSaved]=useState(false);
 const input=Object.fromEntries(Object.entries(form).map(([key,text])=>[key,text===''?0:/^\d+(\.\d+)?$/.test(text)?Number(text):NaN])) as FinanceInput;
 const withinLimits=Object.entries(input).every(([key,amount])=>amount<=(key==='interest'?1000:1e10));
 let outcome:ReturnType<typeof calculate>|null=null;
 try{if(code && form.salary!=='' && withinLimits) outcome=calculate(input);}catch{}
 const round=(value:number)=>new Intl.NumberFormat(lang==='bn'?'bn-BD':'en-BD',{maximumFractionDigits:0}).format(value);
 const groups=[
  {title:['Income and contract','আয় ও চুক্তি'],keys:['salary','rate','duration'] as const},
  {title:['One-time migration costs (BDT)','এককালীন অভিবাসন ব্যয় (টাকা)'],keys:initialKeys},
  {title:['Monthly living costs (BDT)','মাসিক জীবনযাত্রার ব্যয় (টাকা)'],keys:monthlyKeys},
  {title:['Loan financing (BDT)','ঋণের হিসাব (টাকা)'],keys:['loan','interest','repayment'] as const},
 ] as const;
 const promisedBDT=data?.promises.salary&&data.promises.period&&data.promises.currency===code
  ? contractFinance({...data,rates:{...data.rates,[code]:input.rate}}).promisedBDT : source?.promisedBDT??null;
 const changedBenefits=data?compare(data.contract,data.promises).filter(row=>row.status==='mismatch'&&row.promised==='free'&&(row.key==='food'||row.key==='accommodation')):[];
 const benefitCosts=changedBenefits.map(row=>({key:row.key,monthly:row.key==='food'?input.food:input.housing}));
 const promisedOutcome=promisedBDT!==null&&outcome?outcome.net+(promisedBDT-outcome.gross+benefitCosts.reduce((sum,item)=>sum+item.monthly,0))*input.duration:null;
 return <div className="wrap workspace"><PageTitle title={t(['Migration Financial Calculator','অভিবাসনের আর্থিক হিসাব'])} body={t(['Estimate your monthly take-home pay and how long it may take to recover migration costs.','মাসে হাতে কত থাকবে আর বিদেশ যাওয়ার খরচ উঠতে কত সময় লাগতে পারে হিসাব করুন।'])}/>
  {linked&&!data&&<p className="alert">{t(['Start a contract analysis to bring in written terms. You can also use the calculator independently.','লিখিত শর্ত আনতে চুক্তি যাচাই শুরু করুন। আলাদাভাবেও হিসাব করতে পারেন।'])}</p>}
  <div className="grid calculator-grid"><div className="stack">
   {groups.map((group,index)=><fieldset className="card" key={group.title[0]}><legend>{t(group.title)}</legend>
    {index===0&&<div className="grid two"><label>{t(['Destination country','গন্তব্য দেশ'])}<input maxLength={120} value={country} onChange={event=>{setCountry(event.target.value);setSaved(false);}}/></label><label>{t(['Currency','মুদ্রা'])}<select value={code} onChange={event=>{setCode(event.target.value);setForm({...form,rate:event.target.value==='BDT'?'1':data?.rates[event.target.value]?.toString()??''});setSaved(false);}}><option value="">{t(['Choose','বাছুন'])}</option>{[...new Set([...currencies,...(source?.code?[source.code]:[])])].map(currency=><option key={currency}>{currency}</option>)}</select></label></div>}
    <div className="grid two">{group.keys.map(key=><label key={key}>{t(key==='salary'?['Monthly salary','মাসিক বেতন']:financeLabels[key])}<BilingualNumber value={form[key]} onChange={text=>{setForm({...form,[key]:text});setSaved(false);}} placeholder="0"/></label>)}</div>
   </fieldset>)}
   <p className="alert">{t(assumptions)}</p>
   {data&&<div className="actions"><button className="button primary" disabled={!outcome} onClick={()=>{
    updateAnalysis({costs:input,costsApplied:true,financeCurrency:code,financeCountry:country,rates:{...data.rates,[code]:input.rate}});setSaved(true);
   }}>{t(['Apply to analysis','যাচাইয়ে হিসাব যোগ করুন'])}</button>{saved&&<span role="status">{t(['Applied','যোগ হয়েছে'])}</span>}<Action href="/report" secondary>{t(['Open report','প্রতিবেদন খুলুন'])}<ArrowRight size={17}/></Action></div>}
  </div><div className="stack">
   {outcome?<><div className="finance-highlight"><span>{t(['Monthly disposable income','মাসে হাতে থাকবে'])}</span><strong className="money"><Money value={outcome.disposable}/></strong><p>{t(['During loan repayment','ঋণ পরিশোধ চলাকালীন'])}</p></div>
    <div className="card metric-list"><h2>{t(['Financial summary','আর্থিক সারাংশ'])}</h2>{financialMetrics.map(([key,label])=><div key={key}><span>{t(label)}</span><strong><Money value={outcome[key]}/></strong></div>)}<div><span>{t(['Investment recovery','খরচ ওঠার সময়'])}</span><strong>{outcome.recovery===null?t(['Unreachable','খরচ উঠবে না']):round(outcome.recovery)+' '+t(['months','মাস'])}</strong></div></div>
    <div className="card"><h2>{t(['Cumulative savings and break-even','সঞ্চয় ও খরচ ওঠার হিসাব'])}</h2><div className="chart" role="img" aria-label={t(['Cumulative savings and net benefit by month','মাস অনুযায়ী সঞ্চয় ও নিট লাভ'])}><ResponsiveContainer width="100%" height={240}><ComposedChart data={outcome.timeline} margin={{top:12,right:10,bottom:5,left:0}}><CartesianGrid strokeDasharray="4 4" vertical={false}/><XAxis dataKey="month"/><YAxis width={56} tickFormatter={value=>String(Math.round(value/1000))+'k'}/><Tooltip formatter={value=>round(Number(value))+' BDT'}/><ReferenceLine y={0} stroke="#80948f"/>{outcome.recovery!==null&&outcome.recovery<=input.duration&&<ReferenceLine x={outcome.recovery} stroke="#976011" strokeDasharray="4 4"/>}<Area name={t(['Savings','সঞ্চয়'])} dataKey="savings" stroke="#087761" fill="#bfe6d8" isAnimationActive={false}/><Line name={t(['Net benefit','নিট লাভ'])} dataKey="net" stroke="#976011" dot={false} isAnimationActive={false}/><Legend/></ComposedChart></ResponsiveContainer></div></div>
    <div className="card"><h2>{t(['Monthly income breakdown','মাসিক আয়ের ভাগ'])}</h2><FinanceBars values={[[t(['Salary','বেতন']),outcome.gross],[t(['Living','জীবনযাত্রা']),outcome.living],[t(['Loan','ঋণ']),outcome.payment],[t(['Remaining','অবশিষ্ট']),outcome.disposable]]}/></div>
    <div className="card"><h2>{t(['Migration expense distribution','অভিবাসন ব্যয়ের ভাগ'])}</h2><FinanceBars values={initialKeys.map(key=>[t(financeLabels[key]),input[key]])}/></div>
    {benefitCosts.length>0&&<div className="card metric-list"><h2>{t(['Cost of changed benefits','সুবিধা বদলের খরচ'])}</h2><p>{t(['For benefits promised free, the estimate uses the monthly costs you entered.','বিনামূল্যের প্রতিশ্রুতি ছিল এমন সুবিধার জন্য আপনার দেওয়া মাসিক খরচ ধরা হয়েছে।'])}</p>{benefitCosts.map(item=><div key={item.key}><span>{t(item.key==='food'?['Food over the contract','চুক্তিজুড়ে খাবারের খরচ']:['Housing over the contract','চুক্তিজুড়ে বাসস্থানের খরচ'])}</span><strong><Money value={item.monthly*input.duration}/></strong></div>)}</div>}
    {promisedBDT!==null&&promisedOutcome!==null&&<div className="card"><h2>{t(['Promised vs contracted earnings','প্রতিশ্রুত ও চুক্তির আয়'])}</h2><FinanceBars values={[[t(['Promised','প্রতিশ্রুত']),promisedBDT*input.duration],[t(['Written','লিখিত']),outcome.total]]}/><div className="metric-list"><div><span>{t(['Estimated promised net benefit','প্রতিশ্রুতির ভিত্তিতে আনুমানিক নিট লাভ'])}</span><strong><Money value={promisedOutcome}/></strong></div><div><span>{t(['Estimated written net benefit','লিখিত শর্তে আনুমানিক নিট লাভ'])}</span><strong><Money value={outcome.net}/></strong></div></div></div>}
   </>:<p className="alert" role="status">{t(['Choose a currency and enter a valid salary, exchange rate and contract duration. If borrowing, enter the repayment months.','মুদ্রা বেছে সঠিক বেতন, বিনিময় হার ও চুক্তির মেয়াদ লিখুন। ঋণ থাকলে কিস্তির মেয়াদ দিন।'])}</p>}
  </div></div>
 </div>;
}
function FinanceBars({values}:{values:[string,number][]}){
 return <div className="chart" role="img" aria-label={values.map(([label,value])=>label+' '+value+' BDT').join(', ')}><ResponsiveContainer width="100%" height={Math.max(155,values.length*32+35)}><BarChart layout="vertical" data={values.map(([name,amount])=>({name,amount}))} margin={{right:12}}><XAxis type="number" tickFormatter={value=>String(Math.round(value/1000))+'k'}/><YAxis dataKey="name" type="category" width={108} tick={{fontSize:12}}/><Tooltip formatter={value=>Number(value).toLocaleString()+' BDT'}/><Bar dataKey="amount" fill="#197e68" radius={[0,4,4,0]} isAnimationActive={false}/></BarChart></ResponsiveContainer></div>;
}
