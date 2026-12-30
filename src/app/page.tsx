'use client';
import Image from 'next/image';
import Link from 'next/link';
import {motion,useReducedMotion} from 'motion/react';
import {ArrowRight,ArrowUpRight,Calculator,Check,FileCheck2,FileText,GitCompareArrows,LockKeyhole,ShieldCheck,Headphones,TriangleAlert,Minus} from 'lucide-react';
import {useState} from 'react';
import {Action,Money} from '../components/ui';
import {useLocale} from '../components/state';
import {calculate,defaultFinance} from '../lib/finance';
import {sampleContract,samplePromises,fields} from '../lib/contract';
import {compare} from '../lib/compare';
import {FAQ} from '../components/resources';

const tools=[
 {icon:FileCheck2,title:['Contract Analyzer','চুক্তি যাচাই'],body:['Read the key terms in your overseas job contract, even when it’s written in another language.','চুক্তি অন্য ভাষায় লেখা হলেও চাকরির গুরুত্বপূর্ণ শর্তগুলো সহজ ভাষায় বুঝুন।'],link:'/analyze',className:'mint'},
 {icon:GitCompareArrows,title:['Promise vs Reality','প্রতিশ্রুতি বনাম বাস্তবতা'],body:['Check whether the written salary, working hours, and benefits match what your recruiter offered.','বেতন, কর্মঘণ্টা ও সুযোগ-সুবিধা নিয়োগকারীর প্রতিশ্রুতির সঙ্গে মেলে কি না দেখুন।'],link:'/analyze?sample=rahim',className:'sand'},
 {icon:Calculator,title:['Financial Calculator','আর্থিক হিসাব'],body:['Estimate your take-home pay, migration costs, and how long it could take to recover your investment.','বিদেশ যাওয়ার খরচ, হাতে থাকা টাকা ও খরচ উঠতে কত সময় লাগতে পারে হিসাব করুন।'],link:'/calculator',className:'blue'},
] as const;
export default function Home(){
 const {t}=useLocale();
 const reduce=useReducedMotion();
 const [scenario,setScenario]=useState<'rahim'|'matched'>('rahim');
 const [salary,setSalary]=useState(1200);
 const estimate=calculate({...defaultFinance,salary});
 return <>
  <section className="hero"><div className="wrap hero-grid">
   <motion.div initial={reduce?false:{y:6}} animate={{y:0}} transition={{duration:.26}} className="hero-copy">
    <div className="eyebrow"><ShieldCheck size={16}/>{t(['SAFER LABOUR MIGRATION','নিরাপদ শ্রম অভিবাসন'])}</div>
    <h1>{t(['Know your contract','বিদেশ যাওয়ার আগে,'])}<br/><em>{t(['before you go.','চুক্তি বুঝে নিন।'])}</em></h1>
    <p>{t(['Understand your employment contract, check recruitment promises, and work out what you could earn before going abroad.','চাকরির চুক্তি বুঝুন, নিয়োগকারীর প্রতিশ্রুতি যাচাই করুন এবং বিদেশ যাওয়ার আগে সম্ভাব্য আয়ের হিসাব করুন।'])}</p>
    <div className="actions"><Action href="/analyze"><FileText size={19}/>{t(['Analyze contract','চুক্তি যাচাই করুন'])}<ArrowRight size={18}/></Action><Action href="/analyze?sample=rahim" secondary>{t(['Try a sample contract','নমুনা চুক্তি দিয়ে দেখুন'])}</Action></div>
    <div className="trust"><span><LockKeyhole size={15}/>{t(['No account required','অ্যাকাউন্ট লাগে না'])}</span><span><Check size={16}/>{t(['Bangla & English','বাংলা ও ইংরেজি'])}</span></div>
   </motion.div>
   <Image className="hero-art" src="/illustrations/worker.svg" alt={t(['Illustration of a worker reading his employment contract','চাকরির চুক্তি পড়ছেন একজন কর্মী'])} width={530} height={455} preload/>
  </div></section>
  <section className="section wrap"><div className="section-head"><h2>{t(['Make an informed decision','জেনেবুঝে সিদ্ধান্ত নিন'])}</h2><p>{t(['Three tools to check your offer before you commit.','সিদ্ধান্তের আগে চাকরির প্রস্তাব যাচাই করার তিনটি উপায়।'])}</p></div>
   <div className="grid three">{tools.map(({icon:Icon,title,body,link,className})=><Link className="card tool-card" href={link} key={link}><span className={'tool-icon '+className}><Icon size={25}/></span><h3>{t(title)}</h3><p>{t(body)}</p><span className="tool-link">{t(['Explore tool','ব্যবহার করুন'])}<ArrowUpRight size={17}/></span></Link>)}</div>
  </section>
  <section className="section tinted"><div className="wrap grid split"><div><h2>{t(['Do the promises add up?','প্রতিশ্রুতির সঙ্গে মিল আছে?'])}</h2><p>{t(['Rahim was offered an electrician job in Saudi Arabia. See how the written terms compare with what he was told.','রহিম সৌদি আরবে ইলেকট্রিশিয়ানের কাজের প্রস্তাব পেয়েছিলেন। তাকে যা বলা হয়েছিল, লিখিত চুক্তির সঙ্গে তা মিলিয়ে দেখুন।'])}</p><div className="actions"><button className={'button '+(scenario==='rahim'?'primary':'secondary')} aria-pressed={scenario==='rahim'} onClick={()=>setScenario('rahim')}>{t(['Discrepancies','অমিল দেখুন'])}</button><button className={'button '+(scenario==='matched'?'primary':'secondary')} aria-pressed={scenario==='matched'} onClick={()=>setScenario('matched')}>{t(['Matching terms','মিলে যাওয়া শর্ত'])}</button></div></div>
  <div className="card example"><div className="example-head"><strong>{t(['Sample comparison','নমুনা তুলনা'])}</strong><span>{t(['Promised / Written','প্রতিশ্রুতি / লিখিত'])}</span></div>{compare(sampleContract(scenario),samplePromises).slice(0,4).map(row=><div className="example-row" key={row.key}><span>{t(fields[row.key])}</span><strong>{row.key==='salary'?'2,000 → '+(scenario==='rahim'?'1,200':'2,000')+' SAR':row.key==='hours'?'8 → '+row.field.value:row.status==='missing'?t(['Not mentioned','উল্লেখ নেই']):t(['Free','বিনামূল্যে'])}</strong><span className={'status '+row.status} title={t(row.status==='matched'?['Matched','মিল আছে']:row.status==='mismatch'?['Mismatch','অমিল']:['Missing','উল্লেখ নেই'])}>{row.status==='matched'?<Check size={17}/>:row.status==='mismatch'?<TriangleAlert size={17}/>:<Minus size={17}/>}</span></div>)}</div></div></section>
  <section className="wrap section"><div className="section-head"><h2>{t(['How it works','যেভাবে কাজ করে'])}</h2></div><div className="grid three">{[
   [['Upload your contract','চুক্তি আপলোড করুন'],['Use a PDF or take a clear photo.','পিডিএফ দিন বা পরিষ্কার ছবি তুলুন।']],
   [['Review and compare','যাচাই ও তুলনা করুন'],['Check the extracted terms and add what your agent promised.','চুক্তির শর্তগুলো দেখুন এবং নিয়োগকারীর প্রতিশ্রুতি লিখুন।']],
   [['Plan your next step','পরবর্তী পদক্ষেপ ঠিক করুন'],['Check your costs and save a report with questions to ask.','খরচের হিসাব করুন এবং প্রশ্নসহ প্রতিবেদন রাখুন।']],
  ].map(([title,body],i)=><div className="step" key={i}><span>{i+1}</span><h3>{t(title as [string,string])}</h3><p>{t(body as [string,string])}</p></div>)}</div></section>
  <section className="wrap section compact"><div className="calc-preview grid split"><div><Calculator size={29}/><h2>{t(['How much could you save?','কত টাকা সঞ্চয় হতে পারে?'])}</h2><p>{t(['Try a monthly salary in Saudi riyals using sample costs and an illustrative rate of ৳32.50 per SAR.','নমুনা খরচ ও প্রতি সৌদি রিয়াল ৩২.৫০ টাকা ধরে মাসিক বেতন দিয়ে হিসাব করুন।'])}</p><Action href="/calculator" secondary>{t(['Open calculator','ক্যালকুলেটর খুলুন'])}<ArrowRight size={17}/></Action></div><div className="card mini-calc"><label>{t(['Monthly salary (SAR)','মাসিক বেতন (SAR)'])}<input type="number" min="0" max="1000000" value={salary} onChange={event=>setSalary(Math.max(0,Math.min(1000000,Number(event.target.value))))}/></label><span>{t(['Monthly disposable income','মাসে হাতে থাকবে'])}</span><strong><Money value={estimate.disposable}/></strong></div></div></section>
  <section className="wrap section narrow"><div className="section-head"><h2>{t(['Frequently asked questions','সাধারণ প্রশ্ন'])}</h2></div><FAQ/></section>
  <section className="wrap section compact"><div className="support-strip"><span className="tool-icon mint"><Headphones size={25}/></span><div><h2>{t(['Need help before you go?','বিদেশ যাওয়ার আগে সহায়তা চান?'])}</h2><p>{t(['Find official helplines and guidance for migrant workers.','প্রবাসী কর্মীদের সরকারি হেল্পলাইন ও নির্দেশনা খুঁজুন।'])}</p></div><Action href="/help" secondary>{t(['Help center','সহায়তা কেন্দ্র'])}<ArrowRight size={17}/></Action></div></section>
 </>;
}
