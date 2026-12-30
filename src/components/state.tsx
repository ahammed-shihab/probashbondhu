'use client';
import {createContext,useContext,useEffect,useSyncExternalStore,type ReactNode} from 'react';
import {blankContract, sampleContract,samplePromises,type Contract,type SampleId,type Promises} from '../lib/contract';
import {defaultFinance,type FinanceInput} from '../lib/finance';
import type {Rates} from '../lib/compare';

export type Lang='bn'|'en';
const listeners=new Set<()=>void>();
const subscribe=(listener:()=>void)=>{listeners.add(listener);window.addEventListener('storage',listener);return()=>{listeners.delete(listener);window.removeEventListener('storage',listener);};};
let languageFallback:Lang='bn';
const getLang=():Lang=>{try{return localStorage.getItem('pb-language')==='en'?'en':'bn';}catch{return languageFallback;}};
const serverLang=():Lang=>'bn';
type Analysis={contract:Contract;promises:Promises;mode:'manual'|'sample'|'ai';reviewed:boolean;compared:boolean;date:string;rates:Rates;costs:FinanceInput|null;costsApplied?:boolean;financeCurrency?:string;financeCountry?:string};
let analysis:Analysis|null=null;
const LangContext=createContext<Lang>('bn');
export function Provider({children}:{children:ReactNode}){
 const lang=useSyncExternalStore(subscribe,getLang,serverLang);
 useEffect(()=>{document.documentElement.lang=lang;},[lang]);
 return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}
export function useLocale(){
 const lang=useContext(LangContext);
 return {lang,t:([en,bn]:readonly [string,string])=>lang==='en'?en:bn,
   toggle:()=>{languageFallback=lang==='bn'?'en':'bn';try{localStorage.setItem('pb-language',languageFallback);}catch{}listeners.forEach(listener=>listener());}};
}
export function useAnalysis(){
 return useSyncExternalStore(subscribe,()=>analysis,()=>null);
}
export function updateAnalysis(update:Partial<Analysis>){
 if(!analysis) return;
 analysis={...analysis,...update};
 listeners.forEach(listener=>listener());
}
export function clearAnalysis(){
 analysis=null;
 listeners.forEach(listener=>listener());
}
export function startAnalysis(mode:Analysis['mode'],contract=blankContract(),id:SampleId='rahim'){
 const written=mode==='sample'?sampleContract(id):contract;
 analysis={contract:written,promises:mode==='sample'?samplePromises:{},mode,reviewed:false,compared:false,
  date:new Date().toISOString(),rates:mode==='sample'?{SAR:32.5,BDT:1}:{BDT:1},costs:mode==='sample'?{...defaultFinance,salary:Number(written.salary.value)}:null};
 listeners.forEach(listener=>listener());
}
