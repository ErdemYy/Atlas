import { z } from 'zod';
import { db,layers,mediaRefs,readState,statuses,type Media,type State } from './store';
import { detect,maxImage,sanitizeImage } from './media';
const limit=60*1024*1024;
const rounds=600000;
const encoder=new TextEncoder();
const decoder=new TextDecoder('utf-8',{fatal:true});
const plain=encoder.encode('ATLAS10P');
const secure=encoder.encode('ATLAS10E');
const uuid=z.uuid();
const text=z.string().max(10000);
const day=z.string().regex(/^(?:\d{4}-\d{2}-\d{2})?$/);
const date=z.iso.datetime();
const cost=z.number().min(0).max(1e9);
const kind=z.enum(['country','city','place']);
const ref=z.strictObject({kind,id:z.string().regex(/^[A-Za-z0-9_-]{1,80}$/)});
const photos=z.array(uuid).max(30);
const refs=z.array(ref).max(1500);
function unique<T extends {id:string}>(list:T[]){return new Set(list.map(x=>x.id)).size===list.length;}
const rows=<T extends z.ZodType<{id:string}>>(item:T)=>z.array(item).max(10000).refine(unique);
const stateSchema=z.strictObject({
 id:z.literal('atlas'), profile:z.strictObject({name:z.string().max(120),bio:text,photoId:uuid.optional(),onboarded:z.boolean()}),
 preferences:z.strictObject({view:z.enum(['2D','3D']),layer:z.enum(layers),auto:z.boolean(),speed:z.number().min(.1).max(3),atlas:z.boolean(),quality:z.enum(['Dengeli','Yüksek']),unit:z.enum(['km','mi']),interests:z.array(z.enum(['Doğa','Tarih','Kültür','Mimari','Şehirler','Coğrafya','Macera'])).max(7)}),
 saved:z.array(z.string().regex(/^(country|city|place):[A-Za-z0-9_-]{1,80}$/)).max(10000).default([]),
 statuses:z.record(z.string().regex(/^(country|city|place):[A-Za-z0-9_-]{1,80}$/),z.enum(statuses)),
 visits:rows(z.strictObject({id:uuid,ref,start:day,end:day,note:text,photoIds:photos,created:date,updated:date})),
 journeys:rows(z.strictObject({id:uuid,title:z.string().min(1).max(120),description:text,image:z.string().max(60).optional(),start:day,end:day,status:z.enum(['Taslak','Planlandı','Devam ediyor','Tamamlandı']),stops:refs,days:rows(z.strictObject({id:uuid,title:text,date:day,time:z.string().regex(/^(?:[0-2]\d:[0-5]\d)?$/),note:text,stops:refs,transport:text,budget:cost,done:z.boolean()})),notes:text,budget:cost,currency:z.string().regex(/^[A-Z]{3}$/),expenses:z.record(z.enum(['Ulaşım','Konaklama','Yemek','Aktivite','Diğer']),cost).or(z.partialRecord(z.enum(['Ulaşım','Konaklama','Yemek','Aktivite','Diğer']),cost)),checklist:rows(z.strictObject({id:uuid,title:text,done:z.boolean()})),archived:z.boolean(),created:date,updated:date})),
 collections:rows(z.strictObject({id:uuid,title:z.string().min(1).max(120),image:z.string().max(60).optional(),items:refs})),
 journal:rows(z.strictObject({id:uuid,title:z.string().min(1).max(120),date:day,journeyId:z.union([uuid,z.literal('')]),ref:ref.optional(),note:text,photoIds:photos})),
 quiz:rows(z.strictObject({id:uuid,mode:z.string().max(80),date,score:z.number().int().min(0).max(3000),total:z.number().int().min(1).max(3000)})).refine(a=>a.every(q=>q.score<=q.total)),
 lastBackup:date.optional()
});
const hash=z.string().regex(/^[0-9a-f]{64}$/);
const manifestSchema=z.strictObject({version:z.literal(1),created:date,stateSize:z.number().int().positive().max(8*1024*1024),sha256:hash,media:z.array(z.strictObject({id:uuid,size:z.number().int().min(12).max(maxImage),sha256:hash})).max(600).refine(unique)});
async function digest(data:ArrayBuffer){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',data))].map(n=>n.toString(16).padStart(2,'0')).join('');}
async function key(password:string,salt:Uint8Array<ArrayBuffer>){
  const input=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:rounds,hash:'SHA-256'},input,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
const passwordCheck=(password:string)=>{if(password.length<10||password.length>256)throw Error('Parola 10–256 karakter olmalı.');};
export async function makeBackup(password='') {
  if(password)passwordCheck(password);
  const {state,images}=await db.transaction('r',db.state,db.media,async()=>({state:await readState(),images:await db.media.toArray()}));
  stateSchema.parse(state);
  const payload=encoder.encode(JSON.stringify(state));
  if(images.reduce((size,m)=>size+m.blob.size,payload.length)>limit-100000)throw Error('Yedek boyutu 60 MB sınırını aşıyor.');
  const media=await Promise.all(images.map(async m=>({id:m.id,size:m.blob.size,sha256:await digest(await m.blob.arrayBuffer())})));
  const manifest=encoder.encode(JSON.stringify(manifestSchema.parse({version:1,created:new Date().toISOString(),stateSize:payload.length,sha256:await digest(payload.buffer),media})));
  const size=new ArrayBuffer(4);new DataView(size).setUint32(0,manifest.length);
  const packageBlob=new Blob([size,manifest,payload,...images.map(m=>m.blob)]);
  if(!password)return new Blob([plain,packageBlob],{type:'application/octet-stream'});
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
  const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:secure},await key(password,salt),await packageBlob.arrayBuffer());
  return new Blob([secure,salt,iv,ciphertext],{type:'application/octet-stream'});
}
export async function readBackup(file:Blob,password=''){
  if(file.size<20||file.size>limit)throw Error('Geçersiz yedek boyutu.');
  const bytes=await file.arrayBuffer();
  const prefix=decoder.decode(bytes.slice(0,8));
  let body:ArrayBuffer;
  if(prefix==='ATLAS10E'){
    passwordCheck(password);
    try{body=await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(bytes,24,12),additionalData:secure},await key(password,new Uint8Array(bytes,8,16)),bytes.slice(36));}
    catch{throw Error('Yedek açılamadı. Parolayı ve dosyayı kontrol et.');}
  }else if(prefix==='ATLAS10P'){body=bytes.slice(8);}
  else throw Error('Atlas yedek biçimi tanınmadı.');
  const length=new DataView(body).getUint32(0);
  if(length<10||length>180000||4+length>body.byteLength)throw Error('Geçersiz yedek manifesti.');
  const manifest=manifestSchema.parse(JSON.parse(decoder.decode(body.slice(4,4+length))));
  let cursor=4+length;
  const required=cursor+manifest.stateSize+manifest.media.reduce((n,m)=>n+m.size,0);
  if(required!==body.byteLength)throw Error('Yedek dosyası eksik veya fazla veri içeriyor.');
  const data=body.slice(cursor,cursor+manifest.stateSize);cursor+=manifest.stateSize;
  if(await digest(data)!==manifest.sha256)throw Error('Kişisel veri bütünlüğü doğrulanamadı.');
  const state:State=stateSchema.parse(JSON.parse(decoder.decode(data)));
  if(state.journal.some(x=>x.journeyId&&!state.journeys.some(j=>j.id===x.journeyId)))throw Error('Günlük ve rota ilişkisi geçersiz.');
  if([...state.visits,...state.journeys].some(x=>x.start&&x.end&&x.start>x.end))throw Error('Yedek tarih aralığı geçersiz.');
  const needed=mediaRefs(state);
  if(needed.size!==manifest.media.length||manifest.media.some(m=>!needed.has(m.id)))throw Error('Medya ilişkileri eksik veya geçersiz.');
  const images:Media[]=[];
  for(const m of manifest.media){
    const chunk=body.slice(cursor,cursor+m.size);cursor+=m.size;
    if(await digest(chunk)!==m.sha256)throw Error('Fotoğraf bütünlüğü doğrulanamadı.');
    const type=detect(new Uint8Array(chunk,0,12));
    if(!type)throw Error('Medya türü geçersiz.');
    images.push(await sanitizeImage(new Blob([chunk],{type}),m.id));
  }
  return {state,images};
}
export async function restoreBackup(input:Awaited<ReturnType<typeof readBackup>>,expected:State){
  await db.transaction('rw',db.state,db.media,async()=>{
    if(JSON.stringify(await readState())!==JSON.stringify(expected))throw Error('Önizlemeden sonra kişisel veriler değişti. Yedeği yeniden doğrula.');
    await db.media.clear();
    await db.media.bulkPut(input.images);
    await db.state.put(input.state);
  });
}
