import {Calculator} from '../../components/calculator';
export const metadata={title:'Financial Calculator'};
export default async function Page({searchParams}:{searchParams:Promise<{from?:string}>}){
 return <Calculator linked={(await searchParams).from==='analysis'}/>;
}
