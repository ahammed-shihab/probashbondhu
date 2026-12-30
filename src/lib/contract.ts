import {z} from 'zod';

export const fields = {
 employer:['Employer','নিয়োগকর্তা'], job:['Job title','পদবি'], country:['Destination','গন্তব্য'], location:['Work location','কর্মস্থল'],
 salary:['Basic salary','মূল বেতন'], currency:['Currency','মুদ্রা'], period:['Pay frequency','বেতনের সময়কাল'],
 hours:['Working hours per day','দৈনিক কর্মঘণ্টা'], days:['Working days per week','সাপ্তাহিক কর্মদিবস'],
 overtime:['Overtime','অতিরিক্ত কাজ'], accommodation:['Accommodation','বাসস্থান'], food:['Food','খাবার'],
 transport:['Transportation','যাতায়াত'], insurance:['Medical insurance','স্বাস্থ্যবিমা'], holidays:['Weekly holidays','সাপ্তাহিক ছুটি'],
 leave:['Annual leave','বার্ষিক ছুটি'], duration:['Contract duration (months)','চুক্তির মেয়াদ (মাস)'],
 probation:['Probation','পরীক্ষাকাল'], deductions:['Deductions','বেতন থেকে কর্তন'], termination:['Termination','চুক্তি বাতিল'],
 airfare:['Return airfare','ফেরার বিমানভাড়া'], other:['Other conditions','অন্যান্য শর্ত'],
} as const;
export type Key = keyof typeof fields;
export const keys = Object.keys(fields) as Key[];
export const numeric = ['salary','hours','days','duration'];
export const currencies = ['SAR','AED','QAR','KWD','OMR','MYR','USD','BDT'] as const;
export const periods = {monthly:['Monthly','মাসিক'],yearly:['Yearly','বার্ষিক'],weekly:['Weekly','সাপ্তাহিক']} as const;
export const benefits = {free:['Free','বিনামূল্যে'],paid:['Worker pays','কর্মী পরিশোধ করবেন'],allowance:['Allowance','ভাতা']} as const;
export const terms = ['salary','hours','accommodation','food','job'] as const;
export const promiseKeys = [...terms,'currency','period'] as const;
export type Promises = Partial<Record<typeof promiseKeys[number],string>>;
const field = z.object({
 value:z.string().trim().min(1).max(240).nullable(),
 quote:z.string().trim().min(1).max(600).nullable(),
 page:z.number().int().min(1).max(5000).nullable(),
 en:z.string().trim().max(400), bn:z.string().trim().max(400),
 status:z.enum(['extracted','uncertain','missing','confirmed'])
}).superRefine((value,ctx)=>{
 if ((value.status==='missing') !== (value.value===null) || (value.status==='extracted' && !value.quote)) {
   ctx.addIssue({code:'custom',message:'Invalid evidence or missing value'});
 }
});
export const contractSchema = z.strictObject(Object.fromEntries(keys.map(key=>[key,field])) as Record<Key,typeof field>).superRefine((values,ctx)=>{
 for(const key of keys){
  const value=values[key].value;
  if(value===null || values[key].status==='uncertain') continue;
  if((numeric.includes(key) && (!/^\d+(\.\d+)?$/.test(value)||!Number.isFinite(Number(value))||Number(value)>1e10)) ||
    (key==='hours' && Number(value)>24) || (key==='days' && Number(value)>7) ||
    (key==='duration' && (!Number.isInteger(Number(value)) || Number(value)<1 || Number(value)>600)) ||
    (key==='currency' && !/^[A-Z]{3}$/.test(value)) ||
    (key==='period' && !(value in periods))){
   ctx.addIssue({code:'custom',path:[key],message:'Invalid normalized value'});
  }
 }
});
export type Contract=z.infer<typeof contractSchema>;
export type Field=z.infer<typeof field>;
export const emptyField:Field={value:null,quote:null,page:null,en:'',bn:'',status:'missing'};
export function blankContract():Contract {
 return Object.fromEntries(keys.map(key=>[key,{...emptyField}])) as Contract;
}
export const samplePromises:Promises={salary:'2000',currency:'SAR',period:'monthly',hours:'8',accommodation:'free',food:'free',job:'Electrician'};
export const samples=[
 {id:'matched',name:['Matching terms','প্রতিশ্রুতির সঙ্গে মিল'],lang:'en'},
 {id:'rahim',name:['Rahim’s contract','রহিমের চুক্তি'],lang:'ar'},
 {id:'unclear',name:['Unclear benefits','অস্পষ্ট সুবিধা'],lang:'en'},
] as const;
export type SampleId=typeof samples[number]['id'];
export const sampleClauses:Record<SampleId,Partial<Record<Key,[string,string]>>> = {
 matched:{
  employer:['Sample Horizon Works','Employer: Sample Horizon Works.'],country:['Saudi Arabia','Destination: Saudi Arabia.'],
  job:['Electrician','Role: Electrician.'], salary:['2000','Basic wage: 2,000 SAR per month.'],hours:['8','Work: eight hours per day.'],
  accommodation:['free','The employer provides free housing.'],food:['free','The employer provides free meals.'],
  duration:['24','Term: 24 months.'],overtime:['Paid overtime','Overtime is paid at 150% of the hourly basic wage.'],
 },
 rahim:{
  employer:['Sample Horizon Works','صاحب العمل: شركة الأفق النموذجية.'],country:['Saudi Arabia','بلد العمل: المملكة العربية السعودية.'],
  location:['Riyadh','مكان العمل: الرياض.'],job:['General Labourer','المسمى الوظيفي: عامل عام.'],
  salary:['1200','الأجر الأساسي: ١٢٠٠ ريال سعودي شهرياً.'],hours:['12','ساعات العمل: ١٢ ساعة يومياً.'],
  days:['6','أيام العمل: ٦ أيام أسبوعياً.'],accommodation:['free','يوفر صاحب العمل السكن مجاناً.'],
  duration:['24','مدة العقد: ٢٤ شهراً.'],deductions:['Amount unspecified','يجوز خصم تكاليف إدارية من الأجر دون تحديد قيمتها.'],
 },
 unclear:{
  employer:['Sample Cedar Services','Employer: Sample Cedar Services.'],country:['Saudi Arabia','Destination: Saudi Arabia.'],
  job:['Electrician','Role: Electrician.'],salary:['2000','Basic wage: 2,000 SAR per month.'],hours:['8','Work: eight hours per day.'],
  overtime:['Rate unspecified','Overtime may be required.'],duration:['24','Term: 24 months.'],
 },
};
export function sampleContract(id:SampleId):Contract {
 const data=blankContract();
 const clauses=sampleClauses[id];
 for(const key of keys){
  const clause=clauses[key] ?? (key==='currency' ? ['SAR',clauses.salary![1]] : key==='period' ? ['monthly',clauses.salary![1]] : undefined);
  if(clause) data[key]={...emptyField,value:clause[0],quote:clause[1],page:1,status:'extracted'};
 }
 return data;
}
