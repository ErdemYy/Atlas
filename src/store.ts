import Dexie, { type EntityTable } from 'dexie';
import type { Ref } from './catalog';
import { keyOf } from './catalog';

export const statuses=['Ziyaret ettim','Gitmek istiyorum','Planladım','Dijital olarak keşfettim'] as const;
export type Status = typeof statuses[number];
export const layers=['Coğrafya','Sınırlar','Ziyaretler','İstek listesi','Rotalar','Şehirler','Kültür','Doğa'] as const;
export type Layer=typeof layers[number];
export type Preferences={ view:'2D'|'3D'; layer:Layer; auto:boolean; speed:number; atlas:boolean; quality:'Dengeli'|'Yüksek'; unit:'km'|'mi'; interests:string[] };
export type Profile={name:string; bio:string; photoId?:string; onboarded:boolean};
export type Visit={id:string; ref:Ref; start:string; end:string; note:string; photoIds:string[]; created:string; updated:string};
export type Day={id:string; title:string; date:string; time:string; note:string; stops:Ref[]; transport:string; budget:number; done:boolean};
export type Journey={id:string; title:string; description:string; image?:string; start:string; end:string; status:'Taslak'|'Planlandı'|'Devam ediyor'|'Tamamlandı'; stops:Ref[]; days:Day[]; notes:string; budget:number; currency:string; expenses:Record<string,number>; checklist:{id:string; title:string; done:boolean}[]; archived:boolean; created:string; updated:string};
export type Collection={id:string;title:string;image?:string;items:Ref[]};
export type Journal={id:string;title:string;date:string;journeyId:string;ref?:Ref; note:string; photoIds:string[]};
export type Attempt={id:string;mode:string;date:string;score:number;total:number};
export type State={id:'atlas';profile:Profile;preferences:Preferences;statuses:Record<string,Status>;saved:string[];visits:Visit[];journeys:Journey[];collections:Collection[];journal:Journal[];quiz:Attempt[];lastBackup?:string};
export const initial:State={id:'atlas',profile:{name:'',bio:'',onboarded:false},preferences:{view:'3D',layer:'Coğrafya',auto:false,speed:0.5,atlas:false,quality:'Dengeli',unit:'km',interests:[]},statuses:{},saved:[],visits:[],journeys:[],collections:[],journal:[],quiz:[]};
export type Media={id:string;blob:Blob};
class AtlasDatabase extends Dexie {
  state!:EntityTable<State,'id'>;
  media!:EntityTable<Media,'id'>;
  constructor(){super('atlas-local');this.version(1).stores({state:'id',media:'id'});this.version(2).stores({state:'id',media:'id'}).upgrade(tx=>tx.table('state').toCollection().modify(state=>{state.saved ??= [];}));}
}
export const db=new AtlasDatabase();
export const readState=async()=>await db.state.get('atlas') ?? structuredClone(initial);
export const newId=()=>crypto.randomUUID();
export const now=()=>new Date().toISOString();
export function replaceOne<T extends {id:string}>(rows:T[],value:T) {
  return rows.some(row=>row.id===value.id)?rows.map(row=>row.id===value.id?value:row):[...rows,value];
}
export function mediaRefs(state:State) {
  return new Set([state.profile.photoId,...state.journal.flatMap(x=>x.photoIds),...state.visits.flatMap(x=>x.photoIds)].filter((id):id is string=>!!id));
}
export async function edit(change:(state:State)=>void, additions:Media[]=[]) {
  await db.transaction('rw',db.state,db.media,async()=>{
    const state=await readState();
    change(state);
    const needed=mediaRefs(state);
    if(additions.length) await db.media.bulkPut(additions.filter(m=>needed.has(m.id)));
    await db.state.put(state);
    const obsolete=(await db.media.toCollection().primaryKeys()).filter(id=>!needed.has(id));
    if(obsolete.length) await db.media.bulkDelete(obsolete);
  });
}
export function setStatus(ref:Ref,status:Status|'') {
  return edit(state=>{if(status) state.statuses[keyOf(ref)]=status;else delete state.statuses[keyOf(ref)];});
}
export function setSaved(ref:Ref,save:boolean) {
  const key=keyOf(ref);
  return edit(state=>{const keys=new Set(state.saved);if(save)keys.add(key);else keys.delete(key);state.saved=[...keys];});
}
export async function clearState() {
  await db.transaction('rw',db.state,db.media,async()=>{await db.state.clear();await db.media.clear();});
}
export function blankJourney():Journey {
  const date=now();
  return {id:newId(),title:'',description:'',start:'',end:'',status:'Taslak',stops:[],days:[],notes:'',budget:0,currency:'TRY',expenses:{},checklist:[],archived:false,created:date,updated:date};
}
