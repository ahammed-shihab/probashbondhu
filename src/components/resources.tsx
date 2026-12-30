'use client';
import Link from 'next/link';
import {ArrowUpRight,PhoneCall,Landmark,ClipboardCheck,Globe2} from 'lucide-react';
import {PageTitle} from './ui';
import {useLocale} from './state';

const faq=[
 [['Which documents can I upload?','কোন নথি দিতে পারি?'],['Upload a PDF, JPG or PNG up to 4 MB. Arabic, English and Bangla documents are supported by the Gemini integration.','৪ মেগাবাইট পর্যন্ত পিডিএফ, জেপিজি বা পিএনজি দিন। Gemini দিয়ে আরবি, ইংরেজি ও বাংলা চুক্তি পড়ার ব্যবস্থা আছে।']],
 [['What if my contract leaves a term out?','চুক্তিতে কোনো শর্ত না থাকলে কী হবে?'],['The analysis marks that term as missing. Ask for the full condition in writing before signing.','শর্তটি উল্লেখ নেই দেখাবে। স্বাক্ষরের আগে পুরো শর্ত লিখিতভাবে চান।']],
 [['Can I use this without AI?','এআই ছাড়া ব্যবহার করতে পারি?'],['Yes. Enter the terms manually or practice with a synthetic sample. The financial calculator also works on its own.','হ্যাঁ। শর্ত নিজে লিখুন বা কৃত্রিম নমুনা ব্যবহার করুন। আর্থিক হিসাব আলাদাভাবেও কাজ করে।']],
 [['What happens to the document I upload?','আপলোডের পর চুক্তির কী হয়?'],['The file is processed in memory and sent to Google Gemini after your consent. Read the privacy page before uploading.','ফাইল সাময়িকভাবে মেমরিতে প্রক্রিয়া হয় এবং সম্মতি দিলে Google Gemini-তে পাঠানো হয়। আপলোডের আগে গোপনীয়তা পাতা পড়ুন।']],
] as const;
export function FAQ(){
 const {t}=useLocale();
 return <div className="faq">{faq.map(([question,answer])=><details key={question[0]}><summary>{t(question)}</summary><p>{t(answer)}</p></details>)}</div>;
}
const helpline='https://probashi.gov.bd/pages/static-pages/694032d735ce18e1c056340d';
const checklistSource='https://probashi.gov.bd/pages/static-pages/6940329335ce18e1c055ecde';
export function Help(){
 const {t}=useLocale();
 const resourceCards=[
  {title:['BMET and recruitment agencies','বিএমইটি ও নিয়োগ এজেন্সি'],body:['Ask for the recruiting licence number and confirm its current status with BMET or the official listing before paying.','নিয়োগ লাইসেন্স নম্বর চান। টাকা দেওয়ার আগে বিএমইটি বা সরকারি তালিকায় বর্তমান অবস্থা মিলিয়ে নিন।'],icon:Landmark,links:[['BMET','বিএমইটি','https://bmet.gov.bd/'],['BMET licence lookup','বিএমইটি লাইসেন্স যাচাই','https://raims.oep.gov.bd/agencies'],['Overseas Employment Platform','ওভারসিজ এমপ্লয়মেন্ট প্ল্যাটফর্ম','https://www.oep.gov.bd/agencies']]},
  {title:['Government complaints','সরকারি অভিযোগ'],body:['Keep your signed contract, receipts and relevant messages. Submit a complaint about a government service through GRS or call the migrant worker helpline for guidance.','স্বাক্ষর করা চুক্তি, রসিদ ও প্রাসঙ্গিক বার্তা রাখুন। সরকারি সেবা নিয়ে জিআরএসে অভিযোগ করুন বা নির্দেশনার জন্য প্রবাসী হেল্পলাইনে কল করুন।'],icon:ClipboardCheck,links:[['Government grievance system','অভিযোগ প্রতিকার ব্যবস্থা','https://grs.gov.bd/']]},
  {title:['Embassies and labour wings','দূতাবাস ও শ্রম উইং'],body:['Look up the labour wing in your destination country for local contact information.','স্থানীয় যোগাযোগের জন্য গন্তব্য দেশের শ্রম উইং খুঁজুন।'],icon:Globe2,links:[['Saudi Arabia · Riyadh','সৌদি আরব · রিয়াদ','https://riyadh.mofa.gov.bd/pages/officers-profile'],['UAE, Qatar and other missions','আমিরাত, কাতার ও অন্যান্য মিশন','https://probashi.gov.bd/pages/static-pages/694032df35ce18e1c0563b95']]},
 ];
 return <div className="wrap workspace"><PageTitle title={t(['Help center','সহায়তা কেন্দ্র'])} body={t(['Find official support for safer overseas employment.','নিরাপদ বিদেশি কর্মসংস্থানের জন্য সরকারি সহায়তা খুঁজুন।'])}/>
  <div className="support-strip"><span className="tool-icon mint"><PhoneCall/></span><div><h2>{t(['Migrant worker helpline','প্রবাসী কর্মী হেল্পলাইন'])}</h2><a href={helpline}>{t(['Ministry of Expatriates’ Welfare and Overseas Employment','প্রবাসী কল্যাণ ও বৈদেশিক কর্মসংস্থান মন্ত্রণালয়'])}</a></div><div className="actions"><a className="button primary" href="tel:16135">{t(['Bangladesh','বাংলাদেশ'])} 16135</a><a className="button secondary" href="tel:+8809610102030">{t(['Abroad','বিদেশ'])} +8809610102030</a></div></div>
  <div className="alert actions"><span>{t(['Emergency services in Bangladesh','বাংলাদেশে জরুরি সেবা'])}</span><a className="button secondary" href="tel:999"><PhoneCall size={18}/>999</a><a href="https://probashi.gov.bd/">{t(['Official source','সরকারি উৎস'])}</a></div>
  <div className="grid three resource-grid">{resourceCards.map(({title,body,icon:Icon,links})=><section className="card" key={title[0]}><span className="tool-icon mint"><Icon size={23}/></span><h2>{t(title as [string,string])}</h2><p>{t(body as [string,string])}</p>{links.map(([en,bn,url])=><p key={url}><a href={url}>{t([en,bn])} <ArrowUpRight size={16}/></a></p>)}</section>)}</div>
  <section className="card"><h2>{t(['Pre-migration checklist','বিদেশ যাত্রার প্রস্তুতি'])}</h2><div className="stack checklist">{[
   ['Confirm the recruitment agency’s licence and employer details.','এজেন্সির লাইসেন্স ও নিয়োগকর্তার তথ্য যাচাই করুন।'],
   ['Read salary, job, hours, leave, housing and return travel clauses.','বেতন, পদ, কর্মঘণ্টা, ছুটি, বাসস্থান ও ফেরার খরচের শর্ত পড়ুন।'],
   ['List the fees, keep receipts, and calculate take-home pay.','ফি লিখে রাখুন, রসিদ নিন এবং হাতে থাকা টাকা হিসাব করুন।'],
   ['Save signed documents and share copies with someone you trust.','স্বাক্ষর করা নথি রাখুন ও বিশ্বস্ত কাউকে কপি দিন।'],
   ['Save the helpline and your destination’s labour wing contact.','হেল্পলাইন ও গন্তব্য দেশের শ্রম উইংয়ের যোগাযোগ নম্বর রাখুন।'],
  ].map(label=><label key={label[0]}><input type="checkbox"/>{t(label as [string,string])}</label>)}</div><p><a href={checklistSource}>{t(['Ministry pre-departure guidance','মন্ত্রণালয়ের যাত্রার পূর্বপ্রস্তুতি নির্দেশনা'])}<ArrowUpRight size={16}/></a></p></section>
  <h2 className="subheading">{t(['Frequently asked questions','সাধারণ প্রশ্ন'])}</h2><FAQ/>
 </div>;
}
export function Docs(){
 const {t}=useLocale();
 return <div className="wrap workspace narrow"><PageTitle title={t(['Project documentation','প্রকল্পের তথ্য'])} body="SEU CS SPARK 2026 · Domain A · SDG 8.8"/>
  <div className="card prose">
   <h2>{t(['Workflow','কাজের ধারা'])}</h2><p>{t(['Upload a contract, review the extracted terms, compare recruitment promises, estimate costs, then export a report. Manual entry and three synthetic demos work without Gemini credentials.','চুক্তি দিন, সংগৃহীত শর্ত যাচাই করুন, প্রতিশ্রুতি মিলিয়ে দেখুন, খরচের হিসাব করুন এবং প্রতিবেদন নিন। Gemini চাবি ছাড়া নিজে লিখে বা তিনটি কৃত্রিম নমুনা দিয়ে ব্যবহার করা যায়।'])}</p>
   <h2>{t(['Architecture and setup','গঠন ও সেটআপ'])}</h2><p>{t(['Run npm ci and npm run dev in the project directory. Set GEMINI_API_KEY and optionally GEMINI_MODEL in .env.local. The Next.js upload handler validates size, file signature and consent before sending a document to Gemini. Zod validates the returned JSON. Comparison, risk rules and calculations run locally in TypeScript.','প্রকল্প ফোল্ডারে npm ci ও npm run dev চালান। .env.local ফাইলে GEMINI_API_KEY এবং প্রয়োজনে GEMINI_MODEL দিন। Next.js নথির আকার, স্বাক্ষর ও সম্মতি যাচাই করে Gemini-তে পাঠায়। ফলাফলের JSON Zod যাচাই করে। তুলনা ও আর্থিক হিসাব TypeScript-এ স্থানীয়ভাবে চলে।'])}</p>
   <h2>{t(['Attribution','উৎস ও অবদান'])}</h2><p>{t(['Built with Next.js, React, TypeScript, Tailwind CSS, Motion, Recharts, Lucide, Zod, jsPDF, Radix Slot, clsx and tailwind-merge. The Button follows shadcn/ui’s composition pattern. Tooling uses ESLint, tsx and Playwright. Fonts are Inter Variable, Hind Siliguri, and Noto Sans Arabic from Fontsource. Gemini Developer API provides contract extraction. The project brief and Rahim scenario were supplied by the requester. Codex generated application code, copy, the SVG illustration and synthetic samples. No external datasets or official integrations are bundled.','Next.js, React, TypeScript, Tailwind CSS, Motion, Recharts, Lucide, Zod, jsPDF, Radix Slot, clsx ও tailwind-merge ব্যবহৃত। বাটনটি shadcn/ui-এর কম্পোজিশন প্যাটার্ন অনুসরণ করে। পরীক্ষায় ESLint, tsx ও Playwright আছে। Fontsource থেকে Inter Variable, Hind Siliguri ও Noto Sans Arabic। Gemini Developer API নথি পড়ে। প্রকল্পের নির্দেশনা ও রহিমের ঘটনা অনুরোধকারীর দেওয়া। কোড, লেখা, SVG ও কৃত্রিম নমুনা Codex তৈরি করেছে। বাহ্যিক ডেটাসেট বা সরকারি ইন্টিগ্রেশন নেই।'])}</p>
   <h2>{t(['Limitations','সীমাবদ্ধতা'])}</h2><p>{t(['Review extracted values against the original contract. Exchange rates are entered manually. Refreshing clears the active analysis. Downloaded PDFs use rendered pages, and browser print can retain selectable text. Voice features depend on your browser and installed voices.','মূল চুক্তির সঙ্গে ফলাফল মিলিয়ে নিন। বিনিময় হার নিজে দিতে হয়। রিলোড করলে চলমান বিশ্লেষণ মুছে যায়। ডাউনলোড পিডিএফে পৃষ্ঠার ছবি থাকে এবং ব্রাউজার প্রিন্টে লেখা নির্বাচনযোগ্য থাকতে পারে। ভয়েস ব্রাউজার ও ইনস্টল করা কণ্ঠের ওপর নির্ভর করে।'])}</p>
   <p><Link href="/privacy">{t(['Privacy information','গোপনীয়তা তথ্য'])}</Link> · <Link href="/help">{t(['Official resources','সরকারি তথ্য'])}</Link></p>
  </div>
 </div>;
}
export function Privacy(){
 const {t}=useLocale();
 return <div className="wrap workspace narrow"><PageTitle title={t(['Privacy','গোপনীয়তা'])}/>
  <div className="card prose">
   <h2>{t(['Document processing','নথি প্রক্রিয়াকরণ'])}</h2><p>{t(['When you consent and start AI extraction, this app sends the document to Google Gemini over HTTPS. The application processes the file in memory and has no document database. Google handles those requests under its own service terms. Remove unnecessary personal information first.','সম্মতি দিয়ে এআই যাচাই চালালে এই অ্যাপ HTTPS দিয়ে Google Gemini-তে নথি পাঠায়। অ্যাপটি মেমরিতে নথি প্রক্রিয়া করে এবং নথির ডেটাবেস নেই। গুগল নিজের সেবার শর্ত অনুযায়ী অনুরোধ পরিচালনা করে। আগে অপ্রয়োজনীয় ব্যক্তিগত তথ্য মুছে দিন।'])}</p><p><a href="https://ai.google.dev/gemini-api/terms">{t(['Google Gemini API terms','Google Gemini API সেবার শর্ত'])}</a></p>
   <h2>{t(['Data on your device','ডিভাইসে রাখা তথ্য'])}</h2><p>{t(['Contract terms and promises remain in the active tab’s memory until you clear the analysis, reload, or close the tab. The app saves the language preference in browser storage. Downloaded reports stay wherever you save them.','যাচাইয়ের তথ্য মুছলে, রিলোড করলে বা ট্যাব বন্ধ করলে চুক্তির শর্ত ও প্রতিশ্রুতি মেমরি থেকে সরে যায়। ভাষার পছন্দ ব্রাউজারে থাকে। ডাউনলোড করা প্রতিবেদন যেখানে রাখবেন সেখানেই থাকবে।'])}</p>
   <h2>{t(['Optional speech features','ঐচ্ছিক ভয়েস সুবিধা'])}</h2><p>{t(['Voice input and read-aloud use browser or device services. Your browser may send spoken input to its own provider. Manual and sample workflows do not send contract data to Gemini.','ভয়েস ইনপুট ও পড়ে শোনানো ব্রাউজার বা ডিভাইসের সেবা ব্যবহার করে। ব্রাউজার ভয়েস তার নিজস্ব সেবায় পাঠাতে পারে। নিজে লেখা ও নমুনার তথ্য Gemini-তে যায় না।'])}</p>
  </div>
 </div>;
}
