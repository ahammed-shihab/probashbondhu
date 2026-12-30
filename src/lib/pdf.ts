export type ReportBlock={heading?:string;text:string};
export async function makePdf(title:string,blocks:ReportBlock[]){
 const {jsPDF}=await import('jspdf');
 await Promise.all([document.fonts.load('400 18px "Hind Siliguri"','চুক্তি'),document.fonts.load('700 26px "Hind Siliguri"','প্রবাসবন্ধু'),document.fonts.load('400 18px "Noto Sans Arabic"','الأجر')]);
 const pdf=new jsPDF({format:'a4',compress:true});
 pdf.setProperties({title,creator:'ProbashBondhu'});
 const canvas=document.createElement('canvas');
 const width=760,height=1075,pad=53;
 canvas.width=width*2;canvas.height=height*2;
 const drawing=canvas.getContext("2d");
 if(!drawing) throw new Error("Canvas unavailable");
 const context:CanvasRenderingContext2D=drawing;
 context.scale(2,2);context.textBaseline='top';
 const family='"Hind Siliguri","Noto Sans Arabic","Inter Variable",sans-serif';
 let y=0,page=1;
 function start(){
  context.fillStyle='#fff';context.fillRect(0,0,width,height);
  context.fillStyle='#0b5e4e';context.fillRect(0,0,width,10);
  context.fillStyle='#0b5e4e';context.font='700 26px '+family;context.fillText('ProbashBondhu · প্রবাসবন্ধু',pad,32);
  y=83;
 }
 function finish(){
  context.fillStyle='#507069';context.font='400 14px '+family;
  context.fillText('ProbashBondhu  /  '+page,pad,height-40);
  pdf.addImage(canvas,'PNG',0,0,210,297,undefined,'FAST');
 }
 function line(text:string,size:number,bold:boolean){
  const font=(bold?'700 ':'400 ')+size+'px '+family;
  if(y+size+10>height-65){finish();pdf.addPage();page++;start();}
  context.font=font;context.fillStyle=bold?'#103e35':'#173b34';
  const rtl=/^[\u0600-\u06ff]/u.test(text);
  context.direction=rtl?'rtl':'ltr';context.textAlign=rtl?'right':'left';
  context.fillText(text,rtl?width-pad:pad,y);
  context.direction='ltr';context.textAlign='left';y+=size+8;
 }
 function write(text:string,size:number,bold=false){
  context.font=(bold?'700 ':'400 ')+size+'px '+family;
  for(const paragraph of text.split('\n')){
   let current='';
   for(const word of paragraph.split(/\s+/u)){
    const next=current?current+' '+word:word;
    if(current&&context.measureText(next).width>width-pad*2){line(current,size,bold);current=word;}
    else current=next;
   }
   if(current) line(current,size,bold);
  }
 }
 start();write(title,30,true);y+=12;
 for(const block of blocks){
  if(block.heading){
   if(y>height-150){finish();pdf.addPage();page++;start();}
   write(block.heading,21,true);
  }
  write(block.text,17);y+=11;
 }
 finish();
 return new File([pdf.output('blob')],'ProbashBondhu-report.pdf',{type:'application/pdf'});
}
