import {terms,type Contract,type Promises,type Key} from './contract';
import {monthlyPay} from './finance';

export type Rates=Record<string,number>;
export function compare(contract:Contract,promises:Promises,rates:Rates={}){
 const rate=(currency:string)=>rates[currency]>0 ? rates[currency] : null;
 const verified=(key:Key)=>['confirmed','extracted'].includes(contract[key].status);
 return terms.map(key=>{
  const field=contract[key];
  const promised=promises[key]?.trim();
  const written=field.value;
  let status:'matched'|'mismatch'|'missing'|'unverified'='unverified';
  let difference:number|null=null;
  let percent:number|null=null;
  let unit='';
  if(!written) status='missing';
  else if(promised && verified(key)){
   if(key==='salary'){
    const pc=promises.currency, wc=contract.currency.value;
    const p=monthlyPay(Number(promised),promises.period??'');
    const w=monthlyPay(Number(written),contract.period.value??'');
    if(pc && wc && p!==null && w!==null && Number.isFinite(p) && Number.isFinite(w) && verified('currency') && verified('period')){
     const pr=pc===wc?1:rate(pc), wr=pc===wc?1:rate(wc);
     if(pr!==null && wr!==null){
      difference=w*wr-p*pr; unit=pc===wc?pc:'BDT';
      percent=p>0?difference/(p*pr)*100:null;
     }
    }
   } else if(key==='hours'){
    difference=Number(written)-Number(promised);
    if(!Number.isFinite(difference)) difference=null;
   } else {
    const knownBenefit=key==='job'||['free','paid','allowance'].includes(written);
    if(knownBenefit) status=written.normalize('NFKC').toLowerCase()===promised.normalize('NFKC').toLowerCase()?'matched':'mismatch';
   }
   if(difference!==null) status=Math.abs(difference)<0.005?'matched':'mismatch';
  }
  return {key,field,promised,status,difference,percent,unit};
 });
}
export function risks(contract:Contract,rows:ReturnType<typeof compare>,recovery?:number|null){
 const findings:{key:Key,severity:'high'|'clarify'|'info',reason:'difference'|'missing'|'review'|'recovery'|'longHours'}[]=[];
 for(const row of rows){
  if(row.status==='mismatch') findings.push({key:row.key,severity:
   row.key==='job'||(row.key==='salary'&&(row.difference??0)<0)||(row.key==='hours'&&(row.difference??0)>0)?'high':'info',reason:'difference'});
 }
 for(const key of ['salary','hours','accommodation','food','overtime','deductions','termination','insurance','airfare'] as const){
  const field=contract[key];
  if(!field.value || field.status==='uncertain' || /unspecified|unclear/i.test(field.value)){
   findings.push({key,severity:'clarify',reason:field.value?'review':'missing'});
  }
 }
 if(Number(contract.hours.value)>10 && !findings.some(finding=>finding.key==='hours')) findings.push({key:'hours',severity:'clarify',reason:'longHours'});
 if(recovery===null || (recovery!==undefined && contract.duration.value && recovery>Number(contract.duration.value))){
  findings.push({key:'duration',severity:'high',reason:'recovery'});
 }
 return findings;
}
