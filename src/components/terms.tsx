'use client';
import {Check,Minus,TriangleAlert,HelpCircle,Volume2} from 'lucide-react';
import {benefits,periods,fields,type Field,type Key} from '../lib/contract';
import type {compare,risks} from '../lib/compare';
import {useLocale} from './state';

export const statusLabels={
 matched:['Matched','মিল আছে'],mismatch:['Mismatch','অমিল'],missing:['Not mentioned','উল্লেখ নেই'],unverified:['Unverified','যাচাই হয়নি'],
} as const;
const statusIcons={matched:Check,mismatch:TriangleAlert,missing:Minus,unverified:HelpCircle};
export function useTerms(){
 const {t,lang}=useLocale();
 const value=(key:Key,text:string|null|undefined)=>{
  if(!text) return t(statusLabels.missing);
  if(key==='period' && text in periods) return t(periods[text as keyof typeof periods]);
  if((key==='food'||key==='accommodation')&&text in benefits) return t(benefits[text as keyof typeof benefits]);
  const translations:Record<string,string>={'General Labourer':'সাধারণ শ্রমিক','Electrician':'ইলেকট্রিশিয়ান','Saudi Arabia':'সৌদি আরব','Riyadh':'রিয়াদ','Sample Horizon Works':'নমুনা হরাইজন ওয়ার্কস','Sample Cedar Services':'নমুনা সিডার সার্ভিসেস','Amount unspecified':'পরিমাণ উল্লেখ নেই','Rate unspecified':'হার উল্লেখ নেই','Paid overtime':'অতিরিক্ত কাজের পারিশ্রমিক আছে'};
  return lang==='bn'?(translations[text]??text):text;
 };
 const number=(amount:number)=>new Intl.NumberFormat(lang==='bn'?'bn-BD':'en-BD',{maximumFractionDigits:2}).format(amount);
 return {value,number};
}
export function Evidence({field}:{field:Field}){
 const {t,lang}=useLocale();
 const explanation=field[lang];
 if(!field.quote && !explanation) return <p>{t(['No source clause was recorded.','কোনো মূল ধারা সংরক্ষিত নেই।'])}</p>;
 return <div className="evidence">{field.page&&<small>{t(['Page','পৃষ্ঠা'])} {field.page}</small>}{field.quote&&<blockquote dir="auto">{field.quote}</blockquote>}{explanation&&<p>{explanation}</p>}{field.status==='confirmed'&&<small>{t(['Value reviewed by you. Any quoted clause came from the extraction.','মানটি আপনি যাচাই করেছেন। উদ্ধৃত ধারা থাকলে তা চুক্তি থেকে সংগৃহীত।'])}</small>}</div>;
}
export function ReadAloud({text}:{text:string}){
 const {lang,t}=useLocale();
 if(typeof window==='undefined'||!('speechSynthesis' in window)) return null;
 return <button type="button" className="button secondary" onClick={()=>{
  speechSynthesis.cancel();
  const utterance=new SpeechSynthesisUtterance(text);
  utterance.lang=lang==='bn'?'bn-BD':'en-US';
  const voice=speechSynthesis.getVoices().find(voice=>voice.lang.startsWith(lang));
  if(voice) utterance.voice=voice;
  speechSynthesis.speak(utterance);
 }}><Volume2 size={19}/>{t(['Read aloud','শুনুন'])}</button>;
}
export function Comparison({rows,promiseCurrency,contractCurrency,promisePeriod,contractPeriod}:{rows:ReturnType<typeof compare>,promiseCurrency?:string,contractCurrency?:string|null,promisePeriod?:string,contractPeriod?:string|null}){
 const {t}=useLocale();
 const {value,number}=useTerms();
 return <div className="comparison" role="table" aria-label={t(['Promise vs Reality','প্রতিশ্রুতি বনাম বাস্তবতা'])}>
  <div className="comparison-head" role="row">{[['Term','শর্ত'],['Promised','প্রতিশ্রুতি'],['Written','লিখিত চুক্তি'],['Result','ফলাফল']].map(label=><div role="columnheader" key={label[0]}>{t(label as [string,string])}</div>)}</div>
  {rows.map(row=>{
   const Icon=statusIcons[row.status];
   const show=(text:string|null|undefined,currency?:string|null,period?:string|null)=>text&&row.key==='salary'?[number(Number(text)),currency,period&&value('period',period)].filter(Boolean).join(' · '):value(row.key,text);
   return <div className="comparison-item" key={row.key}><div className="comparison-row" role="row">
    <strong role="rowheader">{t(fields[row.key])}</strong>
    <div role="cell"><small>{t(['Promised','প্রতিশ্রুতি'])}</small>{row.promised?show(row.promised,promiseCurrency,promisePeriod):'—'}</div>
    <div role="cell"><small>{t(['Written','লিখিত চুক্তি'])}</small>{show(row.field.value,contractCurrency,contractPeriod)}</div>
    <div role="cell"><span className={'status '+row.status}><Icon size={15}/>{t(statusLabels[row.status])}</span></div>
   </div><details className="row-evidence"><summary>{t(['Explanation and evidence','ব্যাখ্যা ও প্রমাণ'])}</summary><p>{row.difference===null?t(statusLabels[row.status]):(row.difference>0?'+':'')+number(row.difference)+' '+(row.key==='salary'?row.unit+' '+t(['per month','প্রতি মাসে']):t(['hours per day','ঘণ্টা প্রতিদিন']))}</p><Evidence field={row.field}/></details></div>;
  })}
 </div>;
}
export const findingText={
 difference:[['The written term differs from the promise.','লিখিত শর্ত প্রতিশ্রুতির সঙ্গে মেলে না।'],['Your pay, shifts, duties or expenses could change.','আয়, কাজের সময়, দায়িত্ব বা খরচ বদলাতে পারে।'],['Can you explain the difference and confirm the agreed term in writing?','পার্থক্যটি ব্যাখ্যা করে সম্মত শর্ত লিখিতভাবে দেবেন কি?']],
 missing:[['The contract does not specify this term.','চুক্তিতে এই শর্ত উল্লেখ নেই।'],['You may have to cover unexpected costs or have trouble confirming your benefits.','অপ্রত্যাশিত খরচ হতে পারে বা সুবিধা নিশ্চিত করতে সমস্যা হতে পারে।'],['Can you add the exact term to the contract before I sign?','স্বাক্ষরের আগে সঠিক শর্তটি চুক্তিতে যোগ করবেন কি?']],
 review:[['The written condition needs clarification.','লিখিত শর্তটি স্পষ্ট করা দরকার।'],['The amount or conditions may affect your take-home pay or benefits.','পরিমাণ বা শর্ত আয় বা সুবিধায় প্রভাব ফেলতে পারে।'],['What are the exact amounts and conditions?','সঠিক পরিমাণ ও শর্ত কী?']],
 recovery:[['Estimated recovery stretches beyond the contract or is unreachable.','খরচ উঠতে চুক্তির মেয়াদের চেয়ে বেশি সময় লাগতে পারে, অথবা খরচ নাও উঠতে পারে।'],['You could finish the contract before earning back the costs.','চুক্তি শেষে পুরো খরচ উঠে নাও আসতে পারে।'],['Can you give me an itemized list of all fees and confirm take-home pay?','সব ফি আলাদাভাবে লিখে এবং হাতে কত বেতন পাব তা নিশ্চিত করবেন কি?']],
 longHours:[['The contract lists more than ten working hours per day.','চুক্তিতে দৈনিক দশ ঘণ্টার বেশি কাজ উল্লেখ আছে।'],['Long shifts can reduce rest and increase fatigue.','দীর্ঘ কর্মঘণ্টায় বিশ্রাম কমতে পারে ও ক্লান্তি বাড়তে পারে।'],['How are breaks and overtime calculated?','বিরতি ও অতিরিক্ত কাজের হিসাব কীভাবে হবে?']],
} as const;
export const severityLabels={high:['High priority','উচ্চ অগ্রাধিকার'],clarify:['Clarify','স্পষ্ট করুন'],info:['Informational','তথ্য']} as const;
export const disclaimer=['This is decision support. Verify terms against the original document and consult a qualified adviser for legal advice.','এটি সিদ্ধান্ত নেওয়ার সহায়ক তথ্য। মূল চুক্তির সঙ্গে শর্ত মিলিয়ে নিন এবং আইনি পরামর্শের জন্য যোগ্য পরামর্শকের সঙ্গে কথা বলুন।'] as const;
export function Findings({findings,contract}:{findings:ReturnType<typeof risks>,contract:Record<Key,Field>}){
 const {t}=useLocale();
 return <div className="grid two">{findings.map(({key,severity,reason})=><article key={key+reason} className="card finding">
  <span className={'status '+(severity==='high'?'mismatch':severity==='clarify'?'missing':'unverified')}>{t(severityLabels[severity])}</span>
  <h3>{t(fields[key])}</h3><p>{t(findingText[reason][0])}</p><p>{t(findingText[reason][1])}</p>
  <p><strong>{t(['Ask your recruiter','নিয়োগকারীকে জিজ্ঞাসা করুন'])}</strong><br/>{t(findingText[reason][2])}</p>
  {contract[key].quote&&<Evidence field={contract[key]}/>}
 </article>)}</div>;
}
