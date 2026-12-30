export const initialKeys=['recruitment','visa','flight','medical','training','otherInitial'] as const;
export const monthlyKeys=['housing','food','transport','otherMonthly'] as const;
export const financeLabels={
 salary:['Salary','বেতন'], rate:['Exchange rate (BDT per unit)','বিনিময় হার (প্রতি এককে টাকা)'],
 recruitment:['Recruitment fees','নিয়োগ ফি'],visa:['Visa','ভিসা'],flight:['Flight','বিমানভাড়া'],medical:['Medical','স্বাস্থ্য পরীক্ষা'],
 training:['Training','প্রশিক্ষণ'],otherInitial:['Other initial costs','অন্যান্য প্রাথমিক খরচ'],
 housing:['Housing','বাসস্থান'],food:['Food','খাবার'],transport:['Transport','যাতায়াত'],otherMonthly:['Other living costs','অন্যান্য মাসিক খরচ'],
 loan:['Loan principal','ঋণের মূলধন'],interest:['Annual interest (%)','বার্ষিক সুদ (%)'],repayment:['Repayment (months)','ঋণ পরিশোধের সময় (মাস)'],duration:['Contract (months)','চুক্তির মেয়াদ (মাস)'],
} as const;
export type FinanceKey=keyof typeof financeLabels;
export type FinanceInput=Record<FinanceKey,number>;
export const defaultFinance:FinanceInput={salary:1200,rate:32.5,recruitment:450000,visa:30000,flight:45000,medical:10000,training:10000,otherInitial:5000,housing:0,food:5000,transport:1200,otherMonthly:2000,loan:0,interest:0,repayment:24,duration:24};
export function monthlyPay(salary:number,period:string){
 if(period==='monthly') return salary;
 if(period==='weekly') return salary*52/12;
 if(period==='yearly') return salary/12;
 return null;
}
export function installment(principal:number,annual:number,months:number){
 if(principal===0) return 0;
 if(months<1) throw new RangeError('Loan term is required');
 const rate=annual/1200;
 return rate===0 ? principal/months : principal*rate/-Math.expm1(-months*Math.log1p(rate));
}
export function calculate(input:FinanceInput){
 if(Object.values(input).some(value=>!Number.isFinite(value)||value<0) || input.rate<=0 ||
   !Number.isInteger(input.duration) || input.duration<1 || input.duration>600 ||
   !Number.isInteger(input.repayment) || input.repayment>600) throw new RangeError('Invalid financial input');
 const investment=initialKeys.reduce((sum,key)=>sum+input[key],0);
 const living=monthlyKeys.reduce((sum,key)=>sum+input[key],0);
 const gross=input.salary*input.rate;
 const contribution=gross-living;
 const payment=installment(input.loan,input.interest,input.repayment);
 const interest=Math.max(0,payment*input.repayment-input.loan);
 const total=gross*input.duration;
 const savings=contribution*input.duration;
 const net=savings-investment-interest;
 // Full financing cost is included once. Loan principal is already represented by migration expenses.
 const recovery=investment+interest===0 ? 0 : contribution>0 ? Math.ceil((investment+interest)/contribution) : null;
 const timeline=Array.from({length:input.duration+1},(_,month)=>({month,savings:contribution*month,net:contribution*month-investment-interest}));
 return {investment,living,gross,payment,interest,total,savings,net,recovery,disposable:contribution-payment,timeline,
   paymentsAfterContract:Math.max(0,input.repayment-input.duration)*payment};
}
