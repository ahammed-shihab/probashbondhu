export const MAX_UPLOAD=4*1024*1024;
export const mimeTypes=['application/pdf','image/jpeg','image/png'];
export function validFile(bytes:Uint8Array,mime:string){
 if(bytes.length<8||bytes.length>MAX_UPLOAD) return false;
 const signature:Record<string,number[]>={'application/pdf':[37,80,68,70,45],'image/jpeg':[255,216,255],'image/png':[137,80,78,71,13,10,26,10]};
 return signature[mime]?.every((byte,index)=>bytes[index]===byte)??false;
}
