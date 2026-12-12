import { useEffect,useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db,newId,type Media } from './store';
import { imageSize,isSupportedSize } from './imageSize';
export const maxImage=12*1024*1024;
export function detect(bytes:Uint8Array) {
  if(bytes[0]===0xff&&bytes[1]===0xd8&&bytes[2]===0xff)return 'image/jpeg';
  if([137,80,78,71,13,10,26,10].every((n,i)=>bytes[i]===n))return 'image/png';
  const ascii=new TextDecoder().decode(bytes.subarray(0,12));
  if(ascii.startsWith('RIFF')&&ascii.slice(8)==='WEBP')return 'image/webp';
  return '';
}
export async function sanitizeImage(file:Blob,id:string=newId()):Promise<Media>{
  if(file.size>maxImage||file.size<12)throw Error('Fotoğraf boyutu 12 MB sınırını aşıyor veya dosya boş.');
  const raw=await file.arrayBuffer();
  const type=detect(new Uint8Array(raw,0,12));
  if(!type||(file.type&&file.type!==type))throw Error('JPEG, PNG veya WebP dosyası seç.');
  if(!isSupportedSize(imageSize(raw,type)))throw Error('Fotoğraf boyutları okunamadı veya desteklenen sınırı aşıyor.');
  let bitmap:ImageBitmap;
  try{bitmap=await createImageBitmap(file,{imageOrientation:'from-image'});}
  catch{throw Error('Fotoğraf okunamadı.');}
  try{
    if(bitmap.width*bitmap.height>40_000_000||Math.max(bitmap.width,bitmap.height)>10000)throw Error('Fotoğraf çözünürlüğü çok yüksek.');
    const scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height));
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    const ctx=canvas.getContext('2d');
    if(!ctx)throw Error('Fotoğraf işlenemedi.');
    ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
    const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/jpeg',.86));
    if(!blob)throw Error('Fotoğraf kodlanamadı.');
    return {id,blob};
  }finally{bitmap.close();}
}
export function MediaImage({id,alt,className}:{id:string;alt:string;className?:string}){
  const media=useLiveQuery(()=>db.media.get(id),[id]);
  const [url,setUrl]=useState('');
  useEffect(()=>{if(!media){setUrl('');return;}const current=URL.createObjectURL(media.blob);setUrl(current);return()=>URL.revokeObjectURL(current);},[media]);
  return url?<img className={className} src={url} alt={alt}/>:null;
}
export function download(blob:Blob,filename:string){
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
