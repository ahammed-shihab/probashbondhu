'use client';
import {useState} from 'react';
import {Download,Printer,Share2} from 'lucide-react';
import {fields,keys} from '../../lib/contract';
import {calculate} from '../../lib/finance';
import {compare,risks} from '../../lib/compare';
import {financialMetrics,assumptions} from '../../components/calculator';
import {useAnalysis,useLocale} from '../../components/state';
import {Action,PageTitle} from '../../components/ui';
import {disclaimer,findingText,statusLabels,severityLabels,useTerms} from '../../components/terms';
import {contractFinance,EmptyAnalysis} from '../../components/workflow';
import type {ReportBlock} from '../../lib/pdf';

export default function Report(){
 const data=useAnalysis();
 const {t,lang}=useLocale();const {value,number}=useTerms();
 const [pending,setPending]=useState(false);const [notice,setNotice]=useState('');
 if(!data?.compared) return data?<div className="wrap workspace"><Action href="/analyze/results">{t(['Complete the comparison','তুলনা সম্পন্ন করুন'])}</Action></div>:<EmptyAnalysis/>;
 const {contract,promises}=data;
 const rows=compare(contract,promises,data.rates);
 const model=data.costs?calculate(data.costs):null;
 const issues=risks(contract,rows,model?.recovery);
 const title=t(['Employment contract analysis','চাকরির চুক্তি বিশ্লেষণ']);
 const citation=(key:typeof keys[number])=>{
  const item=contract[key];
  return [item.page?t(['Page','পৃষ্ঠা'])+' '+number(item.page):'',item.quote,item[lang]].filter(Boolean).join('\n');
 };
 const format=(amount:number)=>number(amount)+' BDT';
 const forecast=contractFinance(data).promisedBDT;
 const blocks:ReportBlock[]=[
  {text:new Intl.DateTimeFormat(lang==='bn'?'bn-BD':'en-GB',{dateStyle:'long'}).format(new Date(data.date))+' · '+t(data.mode==='sample'?['Synthetic sample','কৃত্রিম নমুনা']:data.mode==='manual'?['Manual entry','নিজে লেখা তথ্য']:['AI extraction reviewed by the user','ব্যবহারকারী যাচাইকৃত এআই তথ্য'])},
  {heading:t(['Contract summary','চুক্তির সারাংশ']),text:['job','country','duration'].map(key=>t(fields[key as 'job'|'country'|'duration'])+' — '+value(key as 'job'|'country'|'duration',contract[key as 'job'|'country'|'duration'].value)).join('\n')},
  {heading:t(['Employment conditions','চাকরির শর্ত']),text:keys.filter(key=>key!=='other').map(key=>t(fields[key])+' — '+value(key,contract[key].value)).join('\n')},
  {heading:t(['Promise vs Reality','প্রতিশ্রুতি বনাম বাস্তবতা']),text:rows.map(row=>t(fields[row.key])+' — '+t(statusLabels[row.status])+'\n'+t(['Promised','প্রতিশ্রুতি'])+' '+(row.promised?value(row.key,row.promised):'—')+(row.key==='salary'&&promises.currency?' '+promises.currency+' '+value('period',promises.period):'')+' · '+t(['Written','লিখিত'])+' '+value(row.key,row.field.value)+(row.key==='salary'&&contract.currency.value?' '+contract.currency.value+' '+value('period',contract.period.value):'')+(citation(row.key)?'\n'+citation(row.key):'')).join('\n')},
  ...(rows[0].difference!==null?[{heading:t(['Salary difference','বেতনের পার্থক্য']),text:[t(['Monthly','মাসিক'])+' '+number(rows[0].difference)+' '+rows[0].unit,t(['Annual','বার্ষিক'])+' '+number(rows[0].difference*12)+' '+rows[0].unit,contract.duration.value?t(['Contract term','চুক্তির মেয়াদ'])+' '+number(rows[0].difference*Number(contract.duration.value))+' '+rows[0].unit:''].filter(Boolean).join('\n')}]:[]),
  {heading:t(['Financial estimate','আর্থিক হিসাব']),text:model&&data.costs?[
   ...financialMetrics.map(([key,label])=>t(label)+' — '+format(model[key])),
   t(['Recovery','খরচ ওঠার সময়'])+' — '+(model.recovery===null?t(['Unreachable','খরচ উঠবে না']):number(model.recovery)+' '+t(['months','মাস'])),
   t(['Exchange rate','বিনিময় হার'])+' — '+format(data.costs.rate)+' / '+(data.financeCurrency??contract.currency.value??'—'),
   data.financeCountry??'',forecast!==null?t(['Promised gross earnings','প্রতিশ্রুত মোট আয়'])+' — '+format(forecast*data.costs.duration):'',t(assumptions),
  ].filter(Boolean).join('\n'):t(['No financial estimate applied. Open the calculator and apply your inputs to this analysis.','আর্থিক হিসাব যোগ হয়নি। ক্যালকুলেটরে তথ্য দিয়ে যাচাইয়ে যোগ করুন।'])},
  ...issues.map(issue=>({heading:t(severityLabels[issue.severity])+' · '+t(fields[issue.key]),text:[...findingText[issue.reason].map(label=>t(label)),citation(issue.key)].filter(Boolean).join('\n')})),
  {heading:t(['Next steps','পরবর্তী পদক্ষেপ']),text:t(['Ask for the agreed terms in writing, keep copies, and use the official resources in the help center if you need support.','সম্মত শর্ত লিখিতভাবে চান, কপি রাখুন এবং প্রয়োজনে সহায়তা কেন্দ্রের সরকারি তথ্য ব্যবহার করুন।'])},
  {heading:t(['Disclaimer','দায়সীমা']),text:t(disclaimer)},
 ];
 async function exportReport(share:boolean){
  setPending(true);setNotice('');
  try{
   // The generated file can take longer than the transient activation window.
   const {makePdf}=await import('../../lib/pdf');
   const file=await makePdf(title,blocks);
   if(share&&navigator.canShare?.({files:[file]})){
    await navigator.share({files:[file],title});return;
   }
   const url=URL.createObjectURL(file);
   const anchor=document.createElement('a');anchor.href=url;anchor.download=file.name;anchor.click();
   setTimeout(()=>URL.revokeObjectURL(url),10000);
   if(share) setNotice(t(['PDF downloaded for sharing.','শেয়ারের জন্য পিডিএফ ডাউনলোড হয়েছে।']));
  }catch(error){
   if(error instanceof DOMException&&error.name==='AbortError') return;
   setNotice(t(['Export could not finish. Try again or use Print.','রপ্তানি শেষ হয়নি। আবার চেষ্টা করুন বা প্রিন্ট করুন।']));
  }finally{setPending(false);}
 }
 return <div className="wrap workspace report"><div className="print-hide"><PageTitle title={t(['Report preview','প্রতিবেদন দেখুন'])} body={t(['Review the evidence and financial assumptions before saving a copy.','কপি সংরক্ষণের আগে প্রমাণ ও আর্থিক হিসাবের ভিত্তি দেখুন।'])}/>
  <div className="actions page-actions"><button className="button primary" disabled={pending} onClick={()=>exportReport(false)}><Download size={18}/>{t(pending?['Preparing PDF…','পিডিএফ তৈরি হচ্ছে…']:['Download PDF','পিডিএফ ডাউনলোড'])}</button><button className="button secondary" onClick={()=>window.print()}><Printer size={18}/>{t(['Print','প্রিন্ট'])}</button><button className="button secondary" disabled={pending} onClick={()=>exportReport(true)}><Share2 size={18}/>{t(['Share PDF','পিডিএফ শেয়ার'])}</button><Action href="/analyze/results" secondary>{t(['Back to results','ফলাফলে ফিরুন'])}</Action></div>{notice&&<p role="status" className="alert">{notice}</p>}</div>
  <article className="card report-paper"><div className="report-brand">ProbashBondhu · প্রবাসবন্ধু</div><h1>{title}</h1>{blocks.map((block,index)=><section key={index}>{block.heading&&<h2>{block.heading}</h2>}<p dir="auto">{block.text}</p></section>)}</article>
 </div>;
}
