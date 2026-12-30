'use client';
import {useState} from 'react';
import {Mic} from 'lucide-react';
import {useAnalysis,useLocale} from './state';

export function BilingualNumber({value,onChange,placeholder}:{value:string,onChange:(text:string)=>void,placeholder?:string}){
 return <input inputMode="decimal" value={value} maxLength={18} placeholder={placeholder} onChange={event=>onChange(event.target.value.replace(/[০-৯]/g,char=>String(char.charCodeAt(0)-2534)))}/>;
}
export function Wizard({step}:{step:number}){
 const {t}=useLocale();const data=useAnalysis();
 return <div className="wizard"><ol aria-label={t(['Analysis steps','যাচাইয়ের ধাপ'])}>{[
  ['Upload','আপলোড'],['Review','যাচাই'],['Promises','প্রতিশ্রুতি'],['Results','ফলাফল'],
 ].map((label,index)=><li aria-current={index===step?'step':undefined} key={label[0]}><span>{index+1}</span>{t(label as [string,string])}</li>)}</ol>
 {step>0&&data&&<span className="status unverified">{t(data.mode==='sample'?['Sample mode','নমুনা মোড']:data.mode==='manual'?['Manual entry','নিজে লেখা তথ্য']:['AI extraction','এআই থেকে সংগৃহীত'])}</span>}</div>;
}
type SpeechConstructor=new()=> {
 lang:string;onresult:((result:{results:ArrayLike<ArrayLike<{transcript:string}>>})=>void)|null;
 onerror:(()=>void)|null;onend:(()=>void)|null;start:()=>void;
};
export function SpeechInput({onText}:{onText:(text:string)=>void}){
 const {lang,t}=useLocale();const [status,setStatus]=useState<'idle'|'listening'|'error'>('idle');
 if(typeof window==='undefined') return null;
 const browser=window as Window&{SpeechRecognition?:SpeechConstructor,webkitSpeechRecognition?:SpeechConstructor};
 const Speech=browser.SpeechRecognition??browser.webkitSpeechRecognition;
 if(!Speech) return null;
 return <div><button className="button secondary speech" type="button" disabled={status==='listening'} onClick={()=>{
  const speech=new Speech();speech.lang=lang==='bn'?'bn-BD':'en-US';setStatus('listening');
  speech.onresult=event=>onText(event.results[0][0].transcript);
  speech.onerror=()=>setStatus('error');speech.onend=()=>setStatus(current=>current==='error'?current:'idle');
  try{speech.start();}catch{setStatus('error');}
 }}><Mic size={16}/>{t(status==='listening'?['Listening…','শোনা হচ্ছে…']:['Speak job title','পদবি বলুন'])}</button>
 {status==='error'&&<small role="alert">{t(['Voice input unavailable. You can type the title.','ভয়েস ইনপুট কাজ করছে না। পদবি লিখতে পারেন।'])}</small>}</div>;
}
