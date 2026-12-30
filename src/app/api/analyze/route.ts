import {NextResponse} from 'next/server';
import {gemini,ProviderError} from '../../../lib/gemini';
import {MAX_UPLOAD,validFile} from '../../../lib/upload';

export const runtime='nodejs';
export const maxDuration=60;
const requests=new Map<string,{count:number,until:number}>();
const reject=(error:string,status:number)=>NextResponse.json({error},{status,headers:{'Cache-Control':'no-store'}});
export async function POST(request:Request){
 const origin=request.headers.get('origin');
 if(origin && origin!==new URL(request.url).origin) return reject('invalid-file',403);
 const length=Number(request.headers.get('content-length'));
 if(length>MAX_UPLOAD+8192) return reject('invalid-file',413);
 if(!request.headers.get('content-type')?.startsWith('multipart/form-data;')) return reject('invalid-file',415);
 const now=Date.now();
 for(const [key,value] of requests) if(value.until<=now) requests.delete(key);
 const ip=process.env.VERCEL ? request.headers.get('x-vercel-forwarded-for')?.split(',')[0].trim() || 'unknown' : 'local';
 const current=requests.get(ip);
 if((current?.count??0)>=6 || (!current&&requests.size>=2000)) return reject('quota',429);
 requests.set(ip,current?{...current,count:current.count+1}:{count:1,until:now+60000});
 try{
  const reader=request.body?.getReader();
  if(!reader) return reject('invalid-file',400);
  const chunks:Uint8Array[]=[];
  let total=0;
  for(;;){
   const chunk=await reader.read();
   if(chunk.done) break;
   total+=chunk.value.length;
   if(total>MAX_UPLOAD+8192){await reader.cancel();return reject('invalid-file',413);}
   chunks.push(chunk.value);
  }
  const bytes=Buffer.concat(chunks);
  const form=await new Response(bytes,{headers:{'content-type':request.headers.get('content-type')!}}).formData();
  const file=form.get('contract');
  if(!(file instanceof File)||form.get('consent')!=='true') return reject('invalid-file',400);
  const data=new Uint8Array(await file.arrayBuffer());
  if(!validFile(data,file.type)) return reject('invalid-file',400);
  return NextResponse.json({contract:await gemini.extract(data,file.type)},{headers:{'Cache-Control':'no-store'}});
 }catch(error){
  if(error instanceof ProviderError) return reject(error.code,error.code==='quota'?429:error.code==='unconfigured'?503:502);
  if(error instanceof TypeError && !error.cause) return reject('invalid-file',400);
  return reject('provider',502);
 }
}
