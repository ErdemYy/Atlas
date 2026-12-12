import { useState } from 'react';
import { ArrowDown,ArrowUp,Archive,CalendarDays,Copy,MapPin,Plus,Route,Trash2 } from 'lucide-react';
import { Link,useNavigate,useParams } from 'react-router-dom';
import { keyOf,photo,useCatalog,type Item,type Ref } from './catalog';
import { blankJourney,edit,newId,now,replaceOne,type Day,type Journey } from './store';
import { stats,useStateData } from './state';
import { distance } from './geo';
import { curated } from './itineraries';
import { DestinationPicker,Dialog,Empty,SectionTitle,Segments } from './ui';
import WorldView from './WorldView';

export function Journeys() {
  const state=useStateData(),catalog=useCatalog();
  const [layer,setLayer]=useState<'Ziyaretler'|'İstek listesi'|'Rotalar'>('Ziyaretler');
  const counts=stats(state,catalog);
  const shortcuts=[['/rotalar','Rotalar','Seyahat planlarını oluştur ve düzenle'],['/koleksiyonlar','Koleksiyonlar','Destinasyonlarını bir araya getir'],['/gunluk','Seyahat Günlüğü','Anılarını cihazında sakla'],['/ziyaretler','Ziyaret Geçmişim','Ziyaretlerini gör ve düzenle']];
  return <main className="page"><header className="page-header"><h1>Yolculuklarım</h1><p>Keşfettiğin yerler, anıların ve hedeflerin.</p></header><div className="journey-summary"><SectionTitle title="Seyahat Haritam" to="/haritam" action="Haritayı Aç"/><Segments values={['Ziyaretler','İstek listesi','Rotalar']} current={layer} onChange={setLayer} label="Seyahat haritası katmanları"/><WorldView simple mode="2D" layer={layer}/><div className="row-between map-foot"><span>Ziyaret Edilen Ülke <strong>{counts.countries.size} / 195</strong></span><span>{Math.round(counts.countries.size/195*100)}% tamamlandı</span></div></div><div className="shortcut-grid">{shortcuts.map(([url,title,description])=><Link to={url} key={url}><Route size={19}/><span><strong>{title}</strong><small>{description}</small></span></Link>)}</div></main>;
}
export function TravelMap(){
  const catalog=useCatalog(),state=useStateData(),nav=useNavigate();
  const [layer,setLayer]=useState<'Ziyaretler'|'İstek listesi'|'Rotalar'>('Ziyaretler');
  const counts=stats(state,catalog);
  const list=catalog.items.filter(i=>layer==='Ziyaretler'&&i.kind==='country'?counts.countries.has(i.id):state.statuses[keyOf(i)]===(layer==='İstek listesi'?'Gitmek istiyorum':layer==='Rotalar'?'Planladım':'Ziyaret ettim'));
  return <main className="page"><header className="page-header"><h1>Seyahat Haritam</h1></header><Segments values={['Ziyaretler','İstek listesi','Rotalar']} current={layer} onChange={setLayer} label="Kişisel harita katmanları"/><div className="travel-map"><WorldView mode="2D" layer={layer} onSelect={i=>nav('/'+i.kind+'/'+i.id)}/></div><p className="map-legend"><MapPin size={15}/> {layer==='Ziyaretler'?'Ziyaret edilen yerler':layer==='İstek listesi'?'Gitmek istediğin yerler':'Planlanan destinasyonlar ve şematik rota'}</p><div className="form-stack">{list.map(i=><Link className="item-row" to={'/'+i.kind+'/'+i.id} key={keyOf(i)}><img src={photo(i.image)} alt=""/><strong>{i.name}</strong></Link>)}</div>{!list.length&&<Empty title="Bu katmanda henüz kişisel kayıt yok"><Link to="/">Bir destinasyon keşfet</Link></Empty>}</main>;
}
const routeFilters=['Önerilen','Klasik','Doğa','Kültür','Kendi Rotalarım'] as const;
export function Routes() {
  const catalog=useCatalog(),state=useStateData();
  const [filter,setFilter]=useState<typeof routeFilters[number]>('Önerilen');
  const [archived,setArchived]=useState(false);
  const options=curated(catalog).filter(r=>filter==='Önerilen'||r.category===filter);
  return <main className="page"><header className="page-header"><h1>Rotalar</h1><Link to="/rota/yeni" className="button primary"><Plus size={18}/> Yeni Rota Oluştur</Link></header><Segments values={routeFilters} current={filter} onChange={setFilter} label="Rota filtreleri"/>
    {filter==='Kendi Rotalarım'&&<label className="check"><input type="checkbox" checked={archived} onChange={e=>setArchived(e.target.checked)}/> Arşivlenenleri göster</label>}
    <div className="route-grid">{filter==='Kendi Rotalarım'?state.journeys.filter(j=>j.archived===archived).map(j=><article className="route-card" key={j.id}><Link to={'/rota/'+j.id}><img src={photo(j.image??catalog.byRef.get(keyOf(j.stops[0]??{kind:'country',id:''}))?.image)} alt=""/><div><h2>{j.title}</h2><p>{j.status} · {j.stops.length} durak</p></div></Link></article>):options.map(r=><article className="route-card" key={r.id}><Link to={'/rota/'+r.id}><img src={photo(r.image)} alt=""/><span className="duration"><CalendarDays size={13}/>{r.days} gün önerisi</span><div><h2>{r.title}</h2><p>{catalog.byRef.get('country:'+r.countryId)?.name}</p><small><MapPin size={14}/>{r.stops.length} durak · {r.category}</small></div></Link></article>)}</div>
    {filter==='Kendi Rotalarım'&&!state.journeys.some(j=>j.archived===archived)&&<Empty title="Henüz rota yok"><Link to="/rota/yeni">İlk rotanı oluştur</Link></Empty>}
  </main>;
}
function StopList({stops,change}:{stops:Ref[];change:(stops:Ref[])=>void}) {
  const catalog=useCatalog();
  function move(index:number,offset:number){const next=[...stops];[next[index],next[index+offset]]=[next[index+offset],next[index]];change(next);}
  return <><ol className="stop-list">{stops.map((r,i)=><li key={keyOf(r)+':'+i}><span>{catalog.byRef.get(keyOf(r))?.name??'Arşivlenmiş destinasyon'}</span><button className="icon" type="button" aria-label="Durağı yukarı taşı" disabled={i===0} onClick={()=>move(i,-1)}><ArrowUp size={15}/></button><button className="icon" type="button" aria-label="Durağı aşağı taşı" disabled={i===stops.length-1} onClick={()=>move(i,1)}><ArrowDown size={15}/></button><button className="icon" type="button" aria-label="Durağı kaldır" onClick={()=>change(stops.filter((_,n)=>n!==i))}><Trash2 size={15}/></button></li>)}</ol><DestinationPicker onPick={r=>change([...stops,r])} label="Durak ekle"/></>;
}
export function RouteDetail() {
  const catalog=useCatalog(),state=useStateData(),{id}=useParams(),nav=useNavigate();
  const [fresh]=useState(blankJourney);
  const template=curated(catalog).find(r=>r.id===id);
  const existing=state.journeys.find(j=>j.id===id);
  const [draft,setDraft]=useState<Journey>();
  const [confirm,setConfirm]=useState(false);
  const [notice,setNotice]=useState('');
  const value=draft??existing??(id==='yeni'?fresh:undefined);
  const update=(part:Partial<Journey>)=>value&&setDraft({...value,...part});
  const makeCopy=(base:Journey)=>({...base,id:newId(),title:base.title+' — Kopya',created:now(),updated:now(),archived:false});
  const asRef=(i:Item)=>({id:i.id,kind:i.kind});
  const points=template?.stops??value?.stops.map(i=>catalog.byRef.get(keyOf(i))).filter((i):i is Item=>!!i)??[];
  const total=points.slice(1).reduce((sum,p,i)=>sum+distance(points[i],p),0);
  const miles=state.preferences.unit==='mi';
  const sharedMap=points.length>0&&<div className="route-map"><WorldView mode="2D" route={points}/><p className="map-legend">Şematik rota · {Math.round(total*(miles?.621371:1)).toLocaleString('tr')} {miles?'mi':'km'} kuş uçuşu</p></div>;
  if(template) return <main className="page"><header className="page-header"><h1>{template.title}</h1><p>{template.days} gün önerisi · {template.category}</p></header><img className="route-hero" src={photo(template.image)} alt=""/><p>{template.description}</p>{sharedMap}<ol className="route-stops">{points.map(i=><li key={keyOf(i)}><Link to={'/'+i.kind+'/'+i.id}>{i.name}</Link></li>)}</ol><button className="button primary" onClick={()=>{const j=blankJourney();j.title=template.title;j.description=template.description;j.image=template.image;j.stops=points.map(asRef);j.days=points.map(i=>({id:newId(),title:i.name,date:'',time:'',note:'',stops:[asRef(i)],transport:'',budget:0,done:false}));void edit(s=>{s.journeys.push(j);}).then(()=>nav('/rota/'+j.id));}}><Copy size={17}/>Rotalarıma Kopyala</button></main>;
  if(!value)return <main className="page"><Empty title="Rota bulunamadı"><Link to="/rotalar">Rotalara dön</Link></Empty></main>;
  const changeDay=(id:string,part:Partial<Day>)=>update({days:value.days.map(d=>d.id===id?{...d,...part}:d)});
  return <main className="page editor"><header className="page-header"><h1>{existing?existing.title:'Yeni Rota Oluştur'}</h1><Link to="/rotalar">Rotalar</Link></header>
    <form className="form-stack" onSubmit={e=>{e.preventDefault();if(!value.title.trim()||(value.start&&value.end&&value.start>value.end)){setNotice('Başlığı ve seyahat tarihlerini kontrol et.');return;}const saved={...value,title:value.title.trim(),updated:now()};void edit(s=>{s.journeys=replaceOne(s.journeys,saved);}).then(()=>{setDraft(undefined);setNotice('Rota kaydedildi.');if(!existing)nav('/rota/'+saved.id,{replace:true});}).catch(()=>setNotice('Rota kaydedilemedi.'));}}>
    <label>Rota adı<input required maxLength={120} value={value.title} onChange={e=>update({title:e.target.value})}/></label><label>Açıklama<textarea maxLength={2000} value={value.description} onChange={e=>update({description:e.target.value})}/></label>
    <div className="form-grid"><label>Başlangıç<input type="date" value={value.start} onChange={e=>update({start:e.target.value})}/></label><label>Bitiş<input type="date" value={value.end} onChange={e=>update({end:e.target.value})}/></label></div>
    <label>Durum<select value={value.status} onChange={e=>update({status:e.target.value as Journey['status']})}>{['Taslak','Planlandı','Devam ediyor','Tamamlandı'].map(s=><option key={s}>{s}</option>)}</select></label>
    <section className="surface form-stack"><h2>Duraklar</h2><StopList stops={value.stops} change={stops=>update({stops})}/></section>
    {sharedMap}
    <section className="surface form-stack"><div className="row-between"><h2>Günlük Seyahat Planı</h2><button type="button" className="button secondary" onClick={()=>update({days:[...value.days,{id:newId(),title:'',date:'',time:'',note:'',stops:[],transport:'',budget:0,done:false}]})}><Plus size={16}/> Gün ekle</button></div>
    {value.days.map((d,i)=><details key={d.id} className="day-plan" open><summary>{i+1}. Gün {d.title&&'· '+d.title}</summary><div className="form-stack"><label>Gün başlığı<input maxLength={120} value={d.title} onChange={e=>changeDay(d.id,{title:e.target.value})}/></label><div className="form-grid"><label>Tarih<input type="date" value={d.date} onChange={e=>changeDay(d.id,{date:e.target.value})}/></label><label>Saat<input type="time" value={d.time} onChange={e=>changeDay(d.id,{time:e.target.value})}/></label></div><label>Ulaşım<input maxLength={100} value={d.transport} onChange={e=>changeDay(d.id,{transport:e.target.value})}/></label><label>Tahmini bütçe<input type="number" min="0" max="1000000000" step=".01" value={d.budget} onChange={e=>changeDay(d.id,{budget:Number(e.target.value)})}/></label><label>Gün notu<textarea maxLength={4000} value={d.note} onChange={e=>changeDay(d.id,{note:e.target.value})}/></label><StopList stops={d.stops} change={stops=>changeDay(d.id,{stops})}/><label className="check"><input type="checkbox" checked={d.done} onChange={e=>changeDay(d.id,{done:e.target.checked})}/> Tamamlandı</label><button type="button" className="button secondary" onClick={()=>update({days:value.days.filter(x=>x.id!==d.id)})}>Günü kaldır</button></div></details>)}</section>
    <section className="surface form-stack"><div className="row-between"><h2>Hazırlık Listesi</h2><button type="button" className="icon" aria-label="Hazırlık maddesi ekle" onClick={()=>update({checklist:[...value.checklist,{id:newId(),title:'',done:false}]})}><Plus size={20}/></button></div>{value.checklist.map(c=><div className="check-row" key={c.id}><input aria-label="Maddeden tamamlandı" type="checkbox" checked={c.done} onChange={e=>update({checklist:value.checklist.map(x=>x.id===c.id?{...x,done:e.target.checked}:x)})}/><input aria-label="Hazırlık maddesi" maxLength={160} value={c.title} onChange={e=>update({checklist:value.checklist.map(x=>x.id===c.id?{...x,title:e.target.value}:x)})}/><button type="button" className="icon" aria-label="Maddeyi sil" onClick={()=>update({checklist:value.checklist.filter(x=>x.id!==c.id)})}><Trash2 size={16}/></button></div>)}</section>
    <section className="surface form-stack"><h2>Seyahat Bütçesi</h2><div className="form-grid"><label>Planlanan bütçe<input type="number" min="0" max="1000000000" step=".01" value={value.budget} onChange={e=>update({budget:Number(e.target.value)})}/></label><label>Para birimi<select value={value.currency} onChange={e=>update({currency:e.target.value})}>{['TRY','EUR','USD','GBP','JPY','CAD','AUD','CHF'].map(c=><option key={c}>{c}</option>)}</select></label></div><div className="form-grid">{['Ulaşım','Konaklama','Yemek','Aktivite','Diğer'].map(k=><label key={k}>{k}<input type="number" min="0" max="1000000000" step=".01" value={value.expenses[k]??0} onChange={e=>update({expenses:{...value.expenses,[k]:Number(e.target.value)}})}/></label>)}</div><p>Toplam gider {new Intl.NumberFormat('tr',{style:'currency',currency:value.currency}).format(Object.values(value.expenses).reduce((a,b)=>a+b,0))}</p></section>
    <label>Seyahat notları<textarea maxLength={10000} value={value.notes} onChange={e=>update({notes:e.target.value})}/></label><button className="button primary" type="submit">Rotayı Kaydet</button>{notice&&<p role="status">{notice}</p>}
    </form>
    {existing&&<div className="management-actions"><button className="button secondary" onClick={()=>{const copy=makeCopy(value);void edit(s=>{s.journeys.push(copy);}).then(()=>nav('/rota/'+copy.id));}}><Copy size={16}/>Kopyala</button><button className="button secondary" onClick={()=>void edit(s=>{const live=s.journeys.find(j=>j.id===existing.id);if(live)live.archived=!live.archived;}).then(()=>nav('/rotalar'))}><Archive size={16}/>{existing.archived?'Arşivden çıkar':'Arşivle'}</button><button className="button secondary" onClick={()=>setConfirm(true)}><Trash2 size={16}/>Sil</button></div>}
    {confirm&&<Dialog title="Rota silinsin mi?" onClose={()=>setConfirm(false)}><p>Bu işlem rotayı ve günlük seyahat planlarını kaldırır.</p><button className="button primary" onClick={()=>void edit(s=>{s.journeys=s.journeys.filter(j=>j.id!==value.id);s.journal=s.journal.map(j=>j.journeyId===value.id?{...j,journeyId:''}:j);}).then(()=>nav('/rotalar'))}>Rotayı sil</button></Dialog>}
  </main>;
}
