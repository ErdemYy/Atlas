import { useState,type FormEvent } from 'react';
import { ArrowDown,ArrowUp,Plus,Trash2 } from 'lucide-react';
import { Link,useSearchParams } from 'react-router-dom';
import { keyOf,linkTo,photo,useCatalog,type Ref } from './catalog';
import { edit,newId,now,replaceOne,type Collection,type Journal,type Media,type Visit } from './store';
import { useStateData } from './state';
import { DestinationPicker,Dialog,Empty } from './ui';
import { MediaImage,sanitizeImage } from './media';

const dates=new Intl.DateTimeFormat('tr',{dateStyle:'medium',timeZone:'UTC'});
const displayDate=(s:string)=>s?dates.format(new Date(s)):'Tarih belirtilmedi';
type RecordForm={title:string;date:string;end:string;note:string;ref?:Ref;journeyId:string;photoIds:string[];files:File[]};
export function Records({type}:{type:'visit'|'journal'}){
  const isVisit=type==='visit';
  const state=useStateData(),catalog=useCatalog(),[params]=useSearchParams();
  const target=catalog.byRef.get(params.get('konum')??'');
  const blank=():RecordForm=>({title:'',date:'',end:'',note:'',ref:target?{kind:target.kind,id:target.id}:undefined,journeyId:'',photoIds:[],files:[]});
  const [form,setForm]=useState<RecordForm>(blank);
  const [recordId,setRecordId]=useState(params.has('konum')?'new':'');
  const [deleteId,setDeleteId]=useState('');
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const records=isVisit?[...state.visits].sort((a,b)=>b.start.localeCompare(a.start)||b.created.localeCompare(a.created)):[...state.journal].sort((a,b)=>b.date.localeCompare(a.date));
  function open(row?:Visit|Journal){
    setRecordId(row?.id??'new');setError('');
    setForm(row?{...blank(),ref:row.ref,note:row.note,photoIds:row.photoIds,...('start' in row?{date:row.start,end:row.end}:{title:row.title,date:row.date,journeyId:row.journeyId})}:blank());
  }
  async function save(event:FormEvent){
    event.preventDefault();setError('');
    if(isVisit&&!form.ref){setError('Ziyaret edilen destinasyonu seç.');return;}
    if(form.date&&form.end&&form.date>form.end){setError('Bitiş tarihi başlangıçtan önce olamaz.');return;}
    setBusy(true);
    try{
      const media:Media[]=[];
      for(const file of form.files)media.push(await sanitizeImage(file));
      const id=recordId==='new'?newId():recordId;
      const photoIds=[...form.photoIds,...media.map(m=>m.id)];
      await edit(s=>{
        if(isVisit&&form.ref){
          const current=s.visits.find(v=>v.id===id);
          s.visits=replaceOne(s.visits,{id,ref:form.ref,start:form.date,end:form.end,note:form.note,photoIds,created:current?.created??now(),updated:now()});
        }else{
          s.journal=replaceOne(s.journal,{id,title:form.title.trim(),date:form.date,note:form.note,ref:form.ref,journeyId:s.journeys.some(j=>j.id===form.journeyId)?form.journeyId:'',photoIds});
        }
      },media);
      setRecordId('');
    }catch(err){setError(err instanceof Error?err.message:'Kayıt yapılamadı.');}finally{setBusy(false);}
  }
  return <main className="page"><header className="page-header"><h1>{isVisit?'Ziyaret Geçmişim':'Seyahat Günlüğü'}</h1><button className="button primary" onClick={()=>open()}><Plus size={18}/>{isVisit?'Ziyaret Ekle':'Anı Ekle'}</button></header>
    {!records.length&&<Empty title={isVisit?'Henüz ziyaret kaydı yok':'Henüz günlük kaydı yok'}/>}
    <div className="form-stack">{records.map(row=>{
      const item=row.ref&&catalog.byRef.get(keyOf(row.ref));
      return <article className="surface record" key={row.id}><div className="row-between"><div><small>{displayDate('start' in row?row.start:row.date)}</small><h2>{'title' in row?row.title:item?.name??'Arşivlenmiş destinasyon'}</h2></div><button className="icon" aria-label="Kaydı sil" onClick={()=>setDeleteId(row.id)}><Trash2 size={18}/></button></div>{item&&<Link to={linkTo(item)}>{item.name}</Link>}<p className="preserve-lines">{row.note}</p><div className="media-grid">{row.photoIds.map(id=><MediaImage id={id} alt="Kişisel seyahat fotoğrafı" key={id}/>)}</div><button className="button secondary" onClick={()=>open(row)}>Düzenle</button></article>;
    })}</div>
    {recordId&&<Dialog title={isVisit?'Ziyaret Kaydı':'Günlük Kaydı'} onClose={()=>{if(!busy)setRecordId('');}}>
      <form className="form-stack" onSubmit={e=>void save(e)}>
        {!isVisit&&<label>Başlık<input required maxLength={120} value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label>}
        <DestinationPicker label="İlgili destinasyon" onPick={ref=>setForm({...form,ref})}/>{form.ref&&<div className="row-between"><span>{catalog.byRef.get(keyOf(form.ref))?.name??'Arşivlenmiş destinasyon'}</span><button type="button" className="button secondary" onClick={()=>setForm({...form,ref:undefined})}>Kaldır</button></div>}
        <div className="form-grid"><label>{isVisit?'Başlangıç tarihi':'Tarih'}<input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label>{isVisit&&<label>Bitiş tarihi<input type="date" value={form.end} onChange={e=>setForm({...form,end:e.target.value})}/></label>}</div>
        {!isVisit&&<label>İlgili seyahat<select value={form.journeyId} onChange={e=>setForm({...form,journeyId:e.target.value})}><option value="">Seyahat seçilmedi</option>{state.journeys.map(j=><option key={j.id} value={j.id}>{j.title}</option>)}</select></label>}
        <label>Kişisel not<textarea value={form.note} maxLength={10000} onChange={e=>setForm({...form,note:e.target.value})}/></label>
        <label>Fotoğraflar<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={e=>{const files=Array.from(e.target.files??[]);if(files.length+form.photoIds.length>12){setError('Bir kayda en fazla 12 fotoğraf eklenebilir.');e.target.value='';setForm({...form,files:[]});return;}setError('');setForm({...form,files});}}/></label><small>JPEG, PNG veya WebP · Dosya başına en fazla 12 MB</small>
        <div className="media-grid">{form.photoIds.map(id=><div key={id}><MediaImage id={id} alt="Kişisel fotoğraf"/><button type="button" className="button secondary" onClick={()=>setForm({...form,photoIds:form.photoIds.filter(p=>p!==id)})}>Fotoğrafı kaldır</button></div>)}</div>
        {error&&<p role="alert">{error}</p>}<button className="button primary" disabled={busy}>{busy?'Kaydediliyor…':'Kaydet'}</button>
      </form>
    </Dialog>}
    {deleteId&&<Dialog title="Kayıt silinsin mi?" onClose={()=>setDeleteId('')}><button className="button primary" onClick={()=>void edit(s=>{if(isVisit)s.visits=s.visits.filter(v=>v.id!==deleteId);else s.journal=s.journal.filter(v=>v.id!==deleteId);}).then(()=>setDeleteId(''))}>Kaydı Sil</button></Dialog>}
  </main>;
}
export function Collections(){
  const catalog=useCatalog(),state=useStateData(),[params]=useSearchParams();
  const target=catalog.byRef.get(params.get('konum')??'');
  const blank=():Collection=>({id:newId(),title:'',items:target?[{kind:target.kind,id:target.id}]:[]});
  const [active,setActive]=useState<Collection|undefined>(()=>target?blank():undefined);
  const [deleteId,setDeleteId]=useState('');
  const [error,setError]=useState('');
  const swap=(i:number,offset:number)=>{if(!active)return;const items=[...active.items];[items[i],items[i+offset]]=[items[i+offset],items[i]];setActive({...active,items});};
  return <main className="page"><header className="page-header"><h1>Koleksiyonlarım</h1><button className="button primary" onClick={()=>setActive(blank())}><Plus size={18}/>Yeni Koleksiyon</button></header>
    {!state.collections.length&&<Empty title="Henüz koleksiyon yok">Keşfetmek istediğin destinasyonları bir araya getir.</Empty>}
    <div className="route-grid">{state.collections.map(c=><article className="route-card" key={c.id}><img src={photo(c.image??(c.items[0]&&catalog.byRef.get(keyOf(c.items[0]))?.image))} alt=""/><div><h2>{c.title}</h2><p>{c.items.length} destinasyon</p><ul>{c.items.map(r=><li key={keyOf(r)}><Link to={linkTo(r)}>{catalog.byRef.get(keyOf(r))?.name??'Arşivlenmiş destinasyon'}</Link></li>)}</ul><div className="management-actions"><button className="button secondary" onClick={()=>setActive(c)}>Düzenle</button><button className="icon" aria-label="Koleksiyonu sil" onClick={()=>setDeleteId(c.id)}><Trash2 size={17}/></button></div></div></article>)}</div>
    {active&&<Dialog title="Koleksiyon" onClose={()=>setActive(undefined)}><form className="form-stack" onSubmit={e=>{e.preventDefault();if(!active.title.trim()){setError('Koleksiyon adını gir.');return;}void edit(s=>{s.collections=replaceOne(s.collections,{...active,title:active.title.trim()});}).then(()=>setActive(undefined)).catch(()=>setError('Koleksiyon kaydedilemedi.'));}}><label>Koleksiyon adı<input required maxLength={120} value={active.title} onChange={e=>setActive({...active,title:e.target.value})}/></label><label>Kapak<select value={active.image??''} onChange={e=>setActive({...active,image:e.target.value||undefined})}><option value="">İlk destinasyon</option>{Object.entries({istanbul:'İstanbul',rome:'Roma',japan:'Japonya',cappadocia:'Kapadokya'}).map(([v,t])=><option value={v} key={v}>{t}</option>)}</select></label><DestinationPicker onPick={ref=>{if(!active.items.some(r=>keyOf(r)===keyOf(ref)))setActive({...active,items:[...active.items,ref]});}}/><ol className="stop-list">{active.items.map((r,i)=><li key={keyOf(r)}><span>{catalog.byRef.get(keyOf(r))?.name??r.id}</span><button className="icon" type="button" disabled={i===0} aria-label="Yukarı taşı" onClick={()=>swap(i,-1)}><ArrowUp size={16}/></button><button className="icon" type="button" disabled={i===active.items.length-1} aria-label="Aşağı taşı" onClick={()=>swap(i,1)}><ArrowDown size={16}/></button><button type="button" className="icon" aria-label="Koleksiyondan kaldır" onClick={()=>setActive({...active,items:active.items.filter(x=>keyOf(x)!==keyOf(r))})}><Trash2 size={16}/></button></li>)}</ol>{error&&<p role="alert">{error}</p>}<button className="button primary">Koleksiyonu Kaydet</button></form></Dialog>}
    {deleteId&&<Dialog title="Koleksiyon silinsin mi?" onClose={()=>setDeleteId('')}><button className="button primary" onClick={()=>void edit(s=>{s.collections=s.collections.filter(c=>c.id!==deleteId);}).then(()=>setDeleteId(''))}>Koleksiyonu Sil</button></Dialog>}
  </main>;
}
