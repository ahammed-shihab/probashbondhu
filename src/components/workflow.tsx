'use client';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {useEffect,useRef,useState,type FormEvent} from 'react';
import {ArrowRight,Camera,FileText,LoaderCircle,UploadCloud,X} from 'lucide-react';
import {benefits,contractSchema,currencies,emptyField,fields,keys,numeric,periods,promiseKeys,samplePromises,samples,type Key,type SampleId} from '../lib/contract';
import {MAX_UPLOAD,mimeTypes} from '../lib/upload';
import {calculate,monthlyPay} from '../lib/finance';
import {compare,risks} from '../lib/compare';
import {startAnalysis,useAnalysis,useLocale,updateAnalysis,clearAnalysis} from './state';
import {Action,PageTitle} from './ui';
import {Comparison,Evidence,Findings,ReadAloud,disclaimer,useTerms} from './terms';
import {BilingualNumber,Wizard,SpeechInput} from './workflow-controls';

const errors={
 'invalid-file':['Choose a valid PDF, JPG or PNG under 4 MB.','৪ মেগাবাইটের কম সঠিক পিডিএফ, জেপিজি বা পিএনজি দিন।'],
 unconfigured:['AI analysis is unavailable on this deployment. You can enter the terms manually or use a sample.','এই সংস্করণে এআই যাচাই চালু নেই। শর্ত নিজে লিখুন অথবা নমুনা ব্যবহার করুন।'],
 quota:['Analysis is temporarily rate-limited. Try again shortly.','সাময়িকভাবে যাচাইয়ের সীমা পূর্ণ হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।'],
 provider:['Analysis could not finish. Try again or enter terms manually.','যাচাই শেষ হয়নি। আবার চেষ্টা করুন বা নিজে শর্ত লিখুন।'],
 'invalid-response':['The extracted data could not be validated. Try a clearer copy or enter the terms manually.','তথ্য যাচাই করা যায়নি। পরিষ্কার কপি দিয়ে চেষ্টা করুন অথবা নিজে শর্ত লিখুন।'],
} as const;

export function Upload({suggested}:{suggested?:SampleId}){
 const {t}=useLocale();
 const router=useRouter();
 const input=useRef<HTMLInputElement>(null);
 const camera=useRef<HTMLInputElement>(null);
 const [file,setFile]=useState<File|null>(null);
 const [preview,setPreview]=useState<{file:File;url:string}|null>(null);
 const [consent,setConsent]=useState(false);
 const [busy,setBusy]=useState(false);
 const [drag,setDrag]=useState(false);
 const [error,setError]=useState<keyof typeof errors|null>(null);
 const previewUrl=preview?.file===file?preview?.url:undefined;
 useEffect(()=>()=>{if(previewUrl) URL.revokeObjectURL(previewUrl);},[previewUrl]);
 const select=(next:File|undefined)=>{
  if(!next) return;
  if(!mimeTypes.includes(next.type)||next.size<8||next.size>MAX_UPLOAD){setError('invalid-file');return;}
  setError(null);setFile(next);setPreview({file:next,url:URL.createObjectURL(next)});
 };
 async function analyze(){
  if(!file||!consent||busy) return;
  setBusy(true);setError(null);
  try{
   const form=new FormData();
   form.set('contract',file);form.set('consent','true');
   const result=await fetch('/api/analyze',{method:'POST',body:form,signal:AbortSignal.timeout(55000)});
   const payload=await result.json();
   if(!result.ok){setError(Object.hasOwn(errors,payload.error)?payload.error:'provider');return;}
   startAnalysis('ai',contractSchema.parse(payload.contract));router.push('/analyze/review');
  }catch{setError('provider');}finally{setBusy(false);}
 }
 const open=(mode:'sample'|'manual',id?:SampleId)=>{
  startAnalysis(mode,undefined,id);
  router.push('/analyze/review');
 };
 async function loadSample(id:SampleId){
  try{
   const response=await fetch('/samples/'+id+'.pdf');
   if(!response.ok) throw new Error();
   select(new File([await response.blob()],id+'.pdf',{type:'application/pdf'}));
  }catch{setError('provider');}
 }
 return <div className="wrap workspace"><Wizard step={0}/><PageTitle title={t(['Upload your contract','চুক্তি আপলোড করুন'])} body={t(['Add a clear PDF or photo of your employment contract.','চাকরির চুক্তির পরিষ্কার পিডিএফ বা ছবি যোগ করুন।'])}/>
  <div className="grid upload-grid"><section className="card">
   <input hidden ref={input} type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={event=>{select(event.target.files?.[0]);event.target.value='';}}/>
   <input hidden ref={camera} type="file" accept="image/jpeg,image/png" capture="environment" onChange={event=>{select(event.target.files?.[0]);event.target.value='';}}/>
   <div className={'drop '+(drag?'drag':'')} onDragOver={event=>{event.preventDefault();if(!busy)setDrag(true);}} onDragLeave={()=>setDrag(false)} onDrop={event=>{event.preventDefault();setDrag(false);if(!busy)select(event.dataTransfer.files[0]);}}>
    <span className="tool-icon mint"><UploadCloud size={28}/></span><h2>{t(['Drop your contract here','চুক্তির ফাইল এখানে দিন'])}</h2><p>PDF, JPG, PNG · {t(['Up to 4 MB','সর্বোচ্চ ৪ মেগাবাইট'])}</p>
    <div className="actions"><button className="button primary" disabled={busy} onClick={()=>input.current?.click()}>{t(file?['Replace file','ফাইল বদলান']:['Browse files','ফাইল বাছুন'])}</button><button className="button secondary" disabled={busy} onClick={()=>camera.current?.click()}><Camera size={19}/>{t(['Camera','ক্যামেরা'])}</button></div>
   </div>
   {file&&<div className="file"><FileText size={22}/><a href={previewUrl} target="_blank" rel="noreferrer">{file.name} <span>{t(['Preview','দেখুন'])}</span></a><button className="icon-button" disabled={busy} aria-label={t(['Remove file','ফাইল সরান'])} onClick={()=>{setFile(null);setError(null);}}><X size={20}/></button></div>}
   {file&&previewUrl&&(file.type.startsWith('image/')?<object className="document-preview" aria-label={t(['Document preview','চুক্তির প্রিভিউ'])} data={previewUrl} type={file.type}/>:<iframe title={t(['PDF preview','পিডিএফ প্রিভিউ'])} className="document-preview" src={previewUrl}/>)}
   <label className="consent"><input type="checkbox" checked={consent} disabled={busy} onChange={event=>setConsent(event.target.checked)}/><span>{t(['I agree to send this document to Google Gemini for extraction. Remove unnecessary personal information before uploading.','শর্ত বের করার জন্য এই নথি Google Gemini-তে পাঠাতে সম্মত। আপলোডের আগে অপ্রয়োজনীয় ব্যক্তিগত তথ্য মুছে দিন।'])} <Link href="/privacy">{t(['Privacy','গোপনীয়তা'])}</Link></span></label>
   {error&&<p className="alert error" role="alert">{t(errors[error])}</p>}
   {busy&&<div className="progress" role="progressbar" aria-label={t(['Extracting contract terms','চুক্তির শর্ত বের করা হচ্ছে'])}/>}
   <div className="actions"><button className="button primary" disabled={!file||!consent||busy} onClick={analyze}>{busy?<LoaderCircle className="spin" size={19}/>:<ArrowRight size={19}/>} {t(busy?['Reading contract…','চুক্তি পড়া হচ্ছে…']:error?['Retry analysis','আবার যাচাই করুন']:['Extract terms','শর্ত বের করুন'])}</button><button className="button secondary" disabled={busy} onClick={()=>open('manual')}>{t(['Enter terms manually','নিজে শর্ত লিখুন'])}</button></div>
  </section><aside className="card sample-list"><span className="tool-icon sand"><FileText size={24}/></span><h2>{t(['Practice with a sample','নমুনা দিয়ে অনুশীলন করুন'])}</h2><p>{t(['Sample mode uses synthetic documents and preset terms.','নমুনায় কৃত্রিম চুক্তি ও পূর্বনির্ধারিত তথ্য ব্যবহার করা হয়।'])}</p>
   {[...samples].sort((first,second)=>Number(second.id===suggested)-Number(first.id===suggested)).map(sample=><div className={'sample-item '+(sample.id===suggested?'suggested':'')} key={sample.id}><strong>{t(sample.name)}</strong><small>{sample.lang==='ar'?t(['Arabic PDF','আরবি পিডিএফ']):t(['English PDF','ইংরেজি পিডিএফ'])}</small><div className="sample-actions"><button disabled={busy} onClick={()=>open('sample',sample.id)}>{t(['Try sample','নমুনা চালান'])}</button><button disabled={busy} onClick={()=>loadSample(sample.id)}>{t(['Use for AI','এআই-তে দিন'])}</button><a href={'/samples/'+sample.id+'.pdf'} download>{t(['Download','ডাউনলোড'])}</a></div></div>)}
  </aside></div></div>;
}
export function EmptyAnalysis(){
 const {t}=useLocale();
 return <div className="wrap workspace narrow"><PageTitle title={t(['Start a contract analysis','চুক্তি যাচাই শুরু করুন'])} body={t(['An active analysis is needed to view this page. Closing or reloading the tab clears your in-memory analysis.','এই পাতার জন্য চলমান যাচাই দরকার। ট্যাব বন্ধ বা রিলোড করলে সাময়িক তথ্য মুছে যায়।'])}/><Action href="/analyze">{t(['Go to analyzer','চুক্তি যাচাইয়ে যান'])}<ArrowRight size={18}/></Action></div>;
}

export function Review(){
 const data=useAnalysis();
 const {t}=useLocale();const {value}=useTerms();
 const router=useRouter();
 const [error,setError]=useState(false);
 if(!data) return <EmptyAnalysis/>;
 const {contract}=data;
 const edit=(key:Key,text:string)=>{
  const original=contract[key];
  updateAnalysis({reviewed:false,compared:false,costs:null,costsApplied:false,contract:{...contract,[key]:text.trim()?{...original,value:text,status:'confirmed',bn:'',en:''}:emptyField}});
 };
 const submit=(event:FormEvent)=>{
  event.preventDefault();
  const res=contractSchema.safeParse(contract);
  if(!res.success||keys.some(key=>contract[key].status==='uncertain')){setError(true);return;}
  updateAnalysis({reviewed:true,contract:res.data});router.push('/analyze/promises');
 };
 return <div className="wrap workspace"><Wizard step={1}/><PageTitle title={t(['Review contract terms','চুক্তির শর্ত যাচাই করুন'])} body={t(['Confirm unclear terms against the original document. Leave absent terms blank.','অস্পষ্ট শর্ত মূল নথির সঙ্গে মিলিয়ে নিশ্চিত করুন। উল্লেখ না থাকলে ঘর খালি রাখুন।'])}/>
  <form onSubmit={submit}><div className="grid two">{keys.map(key=>{
   const field=contract[key];
   const options=key==='period'?Object.keys(periods):key==='currency'?[...new Set([...currencies,...(field.value?[field.value]:[])])]:null;
   return <div className="card review-card" key={key}>
    <label>{t(fields[key])}
     {options?<select value={field.value??''} onChange={e=>edit(key,e.target.value)}><option value="">{t(['Not mentioned','উল্লেখ নেই'])}</option>{options.map(option=><option key={option} value={option}>{value(key,option)}</option>)}</select>:numeric.includes(key)?<BilingualNumber value={field.value??''} onChange={text=>edit(key,text)} placeholder={t(['Not mentioned','উল্লেখ নেই'])}/>:<input maxLength={240} value={field.value??''} onChange={e=>edit(key,e.target.value)} placeholder={t(['Not mentioned','উল্লেখ নেই'])}/>}
    </label>
    {field.status==='uncertain'&&<div className="actions"><span className="status missing">{t(['Confirmation required','নিশ্চিত করুন'])}</span><button className="button secondary" type="button" onClick={()=>edit(key,field.value??'')}>{t(['Confirm value','মান নিশ্চিত করুন'])}</button><button className="button secondary" type="button" onClick={()=>edit(key,'')}>{t(['Mark missing','উল্লেখ নেই'])}</button></div>}
    {field.quote&&<details><summary>{t(['Source clause','মূল ধারা'])}</summary><Evidence field={field}/></details>}
   </div>;
  })}</div>
  {error&&<p role="alert" className="alert error">{t(['Confirm uncertain fields and check numeric values, hours, and contract months.','অস্পষ্ট শর্ত নিশ্চিত করুন এবং সংখ্যা, কর্মঘণ্টা ও চুক্তির মাস যাচাই করুন।'])}</p>}
  <div className="actions page-actions"><Action href="/analyze" secondary>{t(['Back to upload','আপলোডে ফিরুন'])}</Action><button type="submit" className="button primary">{t(['Continue to promises','প্রতিশ্রুতিতে যান'])}<ArrowRight size={18}/></button></div></form>
 </div>;
}
export function PromisesForm(){
 const data=useAnalysis();const {t}=useLocale();const {value}=useTerms();const router=useRouter();
 const [error,setError]=useState(false);
 const [rateDrafts,setRateDrafts]=useState<Record<string,string>>({});
 if(!data?.reviewed) return data?<div className="wrap workspace"><Action href="/analyze/review">{t(['Review terms first','আগে চুক্তির শর্ত দেখুন'])}</Action></div>:<EmptyAnalysis/>;
 const promises=data.promises;
 const edit=(key:typeof promiseKeys[number],text:string)=>updateAnalysis({promises:{...promises,[key]:text},compared:false});
 const rateCurrencies=[...new Set([promises.currency,data.contract.currency.value].filter((code):code is string=>!!code&&code!=='BDT'))];
 return <div className="wrap workspace"><Wizard step={2}/><PageTitle title={t(['What did your recruiter promise?','নিয়োগকারী কী প্রতিশ্রুতি দিয়েছেন?'])} body={t(['Enter only the terms you remember or have in writing.','কেবল মনে আছে বা লিখিতভাবে পেয়েছেন এমন শর্ত লিখুন।'])}/>
  <form className="card" onSubmit={event=>{
   event.preventDefault();
   const invalid=(promises.salary&&(!/^\d+(\.\d+)?$/.test(promises.salary)||!Number.isFinite(Number(promises.salary))||!promises.currency||!promises.period))||
    (promises.hours&&(!/^\d+(\.\d+)?$/.test(promises.hours)||Number(promises.hours)>24));
   if(invalid){setError(true);return;}
   updateAnalysis({compared:true});router.push('/analyze/results');
  }}>
   {data.mode==='sample'&&<button type="button" className="button secondary" onClick={()=>updateAnalysis({promises:samplePromises,compared:false})}>{t(['Load sample promises','নমুনা প্রতিশ্রুতি পূরণ করুন'])}</button>}
   <div className="grid two form-grid">{promiseKeys.map(key=>{
    const options=key==='period'?Object.keys(periods):key==='currency'?currencies:key==='food'||key==='accommodation'?Object.keys(benefits):null;
    return <div key={key}><label>{t(fields[key])}{options?<select value={promises[key]??''} onChange={e=>edit(key,e.target.value)}><option value="">{t(['Unknown','জানা নেই'])}</option>{options.map(option=><option key={option} value={option}>{value(key,option)}</option>)}</select>:numeric.includes(key)?<BilingualNumber value={promises[key]??''} onChange={text=>edit(key,text)}/>:<input maxLength={240} value={promises[key]??''} onChange={e=>edit(key,e.target.value)}/>}</label>{key==='job'&&<SpeechInput onText={text=>edit(key,text.slice(0,240))}/>}</div>;
   })}{rateCurrencies.map(code=><label key={code}>{t(['BDT per','টাকা প্রতি'])} {code}<BilingualNumber value={rateDrafts[code]??data.rates[code]?.toString()??''} onChange={text=>{setRateDrafts({...rateDrafts,[code]:text});const amount=Number(text);updateAnalysis({rates:{...data.rates,[code]:Number.isFinite(amount)&&amount>0?amount:0}});}}/>{data.mode==='sample'&&<small>{t(['Illustrative rate','নমুনা বিনিময় হার'])}</small>}</label>)}</div>
   {error&&<p role="alert" className="alert error">{t(['Check the salary, currency, pay frequency, and daily hours.','বেতন, মুদ্রা, বেতনের সময়কাল ও দৈনিক কর্মঘণ্টা যাচাই করুন।'])}</p>}
   <div className="actions page-actions"><Action href="/analyze/review" secondary>{t(['Back to review','যাচাইয়ে ফিরুন'])}</Action><button className="button primary" type="submit">{t(['Compare terms','শর্ত তুলনা করুন'])}<ArrowRight size={18}/></button></div>
  </form>
 </div>;
}

export function Results(){
 const data=useAnalysis();const {t}=useLocale();const {number}=useTerms();const router=useRouter();
 if(!data?.compared) return data?<div className="wrap workspace"><Action href={data.reviewed?'/analyze/promises':'/analyze/review'}>{t(['Continue analysis','যাচাই চালিয়ে যান'])}</Action></div>:<EmptyAnalysis/>;
 const {contract,promises}=data;
 const rows=compare(contract,promises,data.rates);
 const salary=rows[0];
 const duration=contract.duration.status!=='uncertain'?Number(contract.duration.value):0;
 const costs=data.costs?calculate(data.costs):null;
 const findings=risks(contract,rows,costs?.recovery);
 return <div className="wrap workspace"><Wizard step={3}/><PageTitle title={t(['Promise vs Reality','প্রতিশ্রুতি বনাম বাস্তবতা'])} body={t(['Check the differences, read the source clauses, and prepare questions before signing.','স্বাক্ষরের আগে অমিল দেখুন, মূল ধারা পড়ুন এবং প্রশ্ন তৈরি করুন।'])}/>
  {salary.difference!==null&&<div className="grid three results-metrics">{[
   [t(['Monthly salary change','মাসিক বেতনের পরিবর্তন']),salary.difference],
   [t(['Annual salary change','বার্ষিক বেতনের পরিবর্তন']),salary.difference*12],
   [t(['Change over contract','চুক্তি জুড়ে পরিবর্তন']),duration?duration*salary.difference:null],
  ].map(([label,amount])=><div className="card" key={label}><small>{label}</small><strong className={typeof amount==='number'&&amount<0?'negative':''}>{amount===null?'—':number(Number(amount))+' '+salary.unit}</strong></div>)}</div>}
  {salary.percent!==null&&<p>{t(['Monthly salary change','মাসিক বেতনের পরিবর্তন'])} {number(salary.percent)}%</p>}
  <Comparison rows={rows} promiseCurrency={promises.currency} promisePeriod={promises.period} contractCurrency={contract.currency.value} contractPeriod={contract.period.value}/>
  {rows.some(row=>row.status==='mismatch'&&(row.key==='food'||row.key==='accommodation'))&&<p className="alert">{t(['Enter the cost of any changed benefits in the calculator to estimate their financial impact.','পরিবর্তিত সুবিধার আর্থিক প্রভাব জানতে ক্যালকুলেটরে খরচ লিখুন।'])}</p>}
  <h2 className="subheading">{t(['What to clarify','যা স্পষ্ট করবেন'])}</h2>
  {findings.length?<Findings findings={findings} contract={contract}/>:<p>{t(['No findings from the rules checked. Review the original contract before signing.','যাচাই করা নিয়মে সমস্যা পাওয়া যায়নি। স্বাক্ষরের আগে মূল চুক্তি দেখুন।'])}</p>}
  <p className="alert">{t(disclaimer)}</p>
  <div className="actions page-actions"><Action href="/calculator?from=analysis">{t(['Calculate financial impact','আর্থিক প্রভাব হিসাব করুন'])}<ArrowRight size={18}/></Action><Action href="/report" secondary>{t(['Preview report','প্রতিবেদন দেখুন'])}</Action><Action href="/analyze/promises" secondary>{t(['Edit promises','প্রতিশ্রুতি বদলান'])}</Action><ReadAloud text={findings.map(finding=>t(fields[finding.key])).join('. ')}/><button className="button secondary" onClick={()=>{clearAnalysis();router.push('/analyze');}}>{t(['Clear analysis','যাচাইয়ের তথ্য মুছুন'])}</button></div>
 </div>;
}
export function contractFinance(data:NonNullable<ReturnType<typeof useAnalysis>>){
 const {contract}=data;
 const code=contract.currency.status==='uncertain'?null:contract.currency.value;
 const salary=contract.salary.value&&contract.period.value&&contract.period.status!=='uncertain'&&contract.salary.status!=='uncertain'
  ? monthlyPay(Number(contract.salary.value),contract.period.value):null;
 const promised=data.promises.salary&&data.promises.period ? monthlyPay(Number(data.promises.salary),data.promises.period):null;
 const promisedRate=data.rates[data.promises.currency??''];
 return {code,salary,promisedBDT:promised===null||!(promisedRate>0)?null:promised*promisedRate};
}
