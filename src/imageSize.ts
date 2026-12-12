type Dimensions = { width: number; height: number };

function jpegSize(data: DataView): Dimensions | undefined {
  const startOfFrame = new Set([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf]);
  let index=2;
  while(index+4<data.byteLength){
    if(data.getUint8(index++)!==0xff)return;
    while(index<data.byteLength&&data.getUint8(index)===0xff)index++;
    if(index+3>=data.byteLength)return;
    const marker=data.getUint8(index++);
    if(marker===0xda||marker===0xd9)return;
    const length=data.getUint16(index);
    const end=index+length;
    if(length<2||end>data.byteLength)return;
    if(startOfFrame.has(marker)&&length>=8)return {height:data.getUint16(index+3),width:data.getUint16(index+5)};
    index=end;
  }
}
function webpSize(data:DataView):Dimensions|undefined {
  const decoder=new TextDecoder();
  let index=12;
  while(index+8<=data.byteLength){
    const type=decoder.decode(new Uint8Array(data.buffer,index,4));
    const length=data.getUint32(index+4,true);
    const chunk=index+8,end=chunk+length;
    if(end>data.byteLength)return;
    if(type==='VP8X'&&length>=10){
      if(data.getUint8(chunk)&2)return;
      const axis=(p:number)=>1+data.getUint8(p)+(data.getUint8(p+1)<<8)+(data.getUint8(p+2)<<16);
      return {width:axis(chunk+4),height:axis(chunk+7)};
    }
    if(type==='VP8L'&&length>=5&&data.getUint8(chunk)===0x2f){
      const bits=data.getUint32(chunk+1,true);
      return {width:(bits&0x3fff)+1,height:((bits>>>14)&0x3fff)+1};
    }
    if(type==='VP8 '&&length>=10&&data.getUint16(chunk+3)===0x9d01&&data.getUint8(chunk+5)===0x2a){
      return {width:data.getUint16(chunk+6,true)&0x3fff,height:data.getUint16(chunk+8,true)&0x3fff};
    }
    index=end+(length&1);
  }
}
export function imageSize(buffer:ArrayBuffer,type:string):Dimensions|undefined {
  const data=new DataView(buffer);
  if(type==='image/png'&&data.byteLength>=24&&data.getUint32(12)===0x49484452)return {width:data.getUint32(16),height:data.getUint32(20)};
  if(type==='image/jpeg')return jpegSize(data);
  if(type==='image/webp')return webpSize(data);
}
export function isSupportedSize(dimensions?:Dimensions) {
  return !!dimensions&&dimensions.width>0&&dimensions.height>0&&Math.max(dimensions.width,dimensions.height)<=10000&&dimensions.width*dimensions.height<=40_000_000;
}
