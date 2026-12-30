'use client';
import Link from 'next/link';
import {ArrowRight,ShieldCheck,Menu,X} from 'lucide-react';
import {usePathname} from 'next/navigation';
import {useState,type ReactNode} from 'react';
import {useLocale} from './state';
import {Button} from './ui/button';

export function Action({href,children,secondary=false}:{href:string,children:ReactNode,secondary?:boolean}){
 return <Button asChild variant={secondary?'secondary':'primary'}><Link href={href}>{children}</Link></Button>;
}
export function Brand(){
 return <Link href="/" className="brand"><span className="brand-mark"><ShieldCheck size={23}/></span><span>Probash<span>Bondhu</span><small>প্রবাসবন্ধু</small></span></Link>;
}
export function Header(){
 const {t,lang,toggle}=useLocale();
 const path=usePathname();
 const [menu,setMenu]=useState(false);
 const links=[['/','Home','হোম'],['/analyze','Contract Analyzer','চুক্তি যাচাই'],['/calculator','Financial Calculator','আর্থিক হিসাব'],['/help','Help Center','সহায়তা কেন্দ্র']];
 return <header className="header"><div className="wrap nav">
  <Brand/>
  <nav id="main-nav" aria-label={t(['Main navigation','প্রধান নেভিগেশন'])} className={menu?'nav-links open':'nav-links'}>
   {links.map(([url,en,bn])=><Link onClick={()=>setMenu(false)} key={url} href={url} aria-current={(url==='/'?path===url:path.startsWith(url))?'page':undefined}>{t([en,bn])}</Link>)}
  </nav>
  <div className="nav-actions"><button className="lang" onClick={toggle} aria-label={lang==='bn'?'Switch to English':'বাংলায় পরিবর্তন করুন'}><span className={lang==='bn'?'active':''}>বাংলা</span><span className={lang==='en'?'active':''}>EN</span></button>
   <Link href="/analyze" className="button primary nav-cta">{t(['Analyze contract','চুক্তি যাচাই করুন'])}<ArrowRight size={16}/></Link>
   <button className="icon-button menu-button" onClick={()=>setMenu(!menu)} aria-controls="main-nav" aria-expanded={menu} aria-label={t(['Menu','মেনু'])}>{menu?<X/>:<Menu/>}</button>
  </div>
 </div></header>;
}
export function Footer(){
 const {t}=useLocale();
 return <footer className="footer"><div className="wrap"><div className="footer-main"><div><Brand/><p>{t(['Know Before You Go.','বিদেশ যাওয়ার আগে, চুক্তি বুঝে নিন।'])}</p></div><div className="footer-links"><Link href="/help">{t(['Help center','সহায়তা কেন্দ্র'])}</Link><Link href="/docs">{t(['Documentation','প্রকল্পের তথ্য'])}</Link><Link href="/privacy">{t(['Privacy','গোপনীয়তা'])}</Link></div></div><div className="footer-line"><span>© 2026 ProbashBondhu</span><span>SEU CS SPARK 2026 · SDG 8.8</span></div></div></footer>;
}
export function PageTitle({title,body,children}:{title:string,body?:string,children?:ReactNode}){
 return <div className="page-title"><h1>{title}</h1>{body&&<p>{body}</p>}{children}</div>;
}
export function Money({value}:{value:number}){
 const {lang}=useLocale();
 return <span className="money">৳{new Intl.NumberFormat(lang==='bn'?'bn-BD':'en-BD',{maximumFractionDigits:0}).format(value)}</span>;
}
