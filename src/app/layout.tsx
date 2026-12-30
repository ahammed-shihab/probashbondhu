import type {Metadata} from 'next';
import '@fontsource-variable/inter';
import '@fontsource/hind-siliguri/400.css';
import '@fontsource/hind-siliguri/500.css';
import '@fontsource/hind-siliguri/600.css';
import '@fontsource/hind-siliguri/700.css';
import '@fontsource/noto-sans-arabic/400.css';
import './styles.css';
import {Provider} from '../components/state';
import {Footer,Header} from '../components/ui';

export const metadata:Metadata={title:{default:'ProbashBondhu | প্রবাসবন্ধু',template:'%s | ProbashBondhu'},description:'Review overseas employment contracts, compare recruitment promises and estimate migration costs. বিদেশ যাওয়ার আগে, চুক্তি বুঝে নিন।'};
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="bn"><body><Provider><a href="#content" className="skip">মূল বিষয়বস্তু / Main content</a><Header/><main id="content">{children}</main><Footer/></Provider></body></html>;
}
