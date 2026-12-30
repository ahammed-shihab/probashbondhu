import {Upload} from '../../components/workflow';
import {samples} from '../../lib/contract';
export const metadata={title:'Contract Analyzer'};
export default async function Page({searchParams}:{searchParams:Promise<{sample?:string}>}){
 const {sample}=await searchParams;
 return <Upload suggested={samples.find(item=>item.id===sample)?.id}/>;
}
