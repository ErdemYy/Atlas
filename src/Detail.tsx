import { useState } from 'react';
import { ArrowLeft,Bookmark,Share2,MapPin,Globe2,Route,Building2,Languages,Banknote,Mountain,Landmark,Sparkles } from 'lucide-react';
import { Link,useNavigate,useParams } from 'react-router-dom';
import { hasPhoto,keyOf,linkTo,normalize,photo,photoTitle,subtitle,useCatalog,type Item,type Ref } from './catalog';
import { distance } from './geo';
import { blankJourney,edit,setSaved,setStatus,statuses } from './store';
import { useStateData } from './state';
import { Card,Dialog,Empty,ItemRow,Segments } from './ui';
import Flag from './Flag';
import population from '../public/data/population.json';
const populationById:Record<string,{value:number;year:number}>=population;
const languageNames = new Intl.DisplayNames(['tr'],{type:'language',fallback:'none'});

const tabs=['Genel Bakış','Keşfedilecek Yerler','Kültür','Şehirler'] as const;
export default function Detail() {
  const {kind,id}=useParams();
  const catalog=useCatalog(),nav=useNavigate();
  const item=catalog.byRef.get(kind+':'+id);
  const [tab,setTab]=useState<typeof tabs[number]>('Genel Bakış');
  const [dialog,setDialog]=useState<'route'|'collection'|'share'|''>('');
  const [message,setMessage]=useState('');
  const state=useStateData();
  if(!item)return <main className="page"><Empty title="Destinasyon bulunamadı"><Link to="/">Keşfet’e dön</Link></Empty></main>;
  const ref:Ref={id:item.id,kind:item.kind};
  const current=state.statuses[keyOf(item)]??'';
  const saved=state.saved.includes(keyOf(item));
  const country=item.kind==='country'?item:catalog.byRef.get('country:'+item.countryId);
  const sameCountryPlaces = catalog.items.filter((i):i is Extract<Item,{kind:'place'}>=>i.kind==='place'&&i.countryId===country?.id);
  const nearby = item.kind==='city' ? sameCountryPlaces
    .map(place=>({place,km:distance(item,place)}))
    .filter(({place,km})=>place.cityId===item.id||km<=60)
    .sort((a,b)=>a.km-b.km).slice(0,6) : [];
  const places = item.kind==='country' ? sameCountryPlaces : nearby.map(({place})=>place);
  const cities=catalog.items.filter(i=>i.kind==='city'&&i.countryId===country?.id&&i.id!==item.id);
  if(item.kind==='city') cities.sort((a,b)=>distance(item,a)-distance(item,b));
  const capitalNames=item.kind==='country'?item.capitals.map(name=>cities.find(city=>
    normalize(city.english)===normalize(name)||normalize(city.name)===normalize(name)
  )?.name??name):[];
  const countryLanguages=item.kind==='country'?item.languages.map((name,index)=>{
    const code=item.languageCodes?.[index];
    return code&&/^[a-z]{2,3}$/.test(code)?languageNames.of(code)??name:name;
  }):[];
  const cover=hasPhoto(item.image);
  const share=async()=>{
    if(navigator.share){try{await navigator.share({title:item.name,url:location.href});return;}catch(error){if(error instanceof Error&&error.name==='AbortError')return;}}
    setDialog('share');
  };
  return <main className="detail page">
    <div className={'detail-cover'+(cover?' has-photo':'')}><img src={photo(item.image)} alt={photoTitle(item.image)}/><div className="detail-controls"><button className="icon" aria-label="Geri" onClick={()=>history.state?.idx>0?nav(-1):nav('/')}><ArrowLeft size={20}/></button><span><button className="icon" aria-label={saved?'İstek listesinden kaldır':'İstek listesine ekle'} aria-pressed={saved} onClick={()=>void setSaved(ref,!saved)}><Bookmark size={19} fill={saved?'currentColor':'none'}/></button><button className="icon" aria-label="Paylaş" onClick={()=>void share()}><Share2 size={19}/></button></span></div>
    <div className="detail-heading">{item.kind!=='country'&&country&&<Link to={linkTo(country)}>{country.name}</Link>}<h1>{item.name}</h1><p><MapPin size={15}/>{item.kind==='place'?item.category+' · ':''}{subtitle(item,catalog)}</p></div>{item.kind==='country'&&<Flag className="flag" code={item.id} hidden/>}</div>
    <div className="detail-body">
      {item.kind==='country'&&<Segments values={tabs} current={tab} onChange={setTab} label="Ülke bilgileri"/>}
      {(tab==='Genel Bakış'||item.kind!=='country')&&<>
        {item.description&&<section className="destination-overview"><p className="detail-lead">{item.description}</p>{item.kind==='city'&&<small>{item.profileKind==='gazetteer'?'GeoNames şehir profili':'Atlas şehir rehberi'}{item.adminArea?' · '+item.adminArea:''}</small>}{cover&&<a className="cover-credit" href={'/media/credits.html#'+item.image}>{photoTitle(item.image)} <span>· Fotoğraf atfı</span></a>}</section>}
        {item.kind==='country'&&<section className="facts"><h2>Temel Bilgiler</h2><div className="facts-grid">{[
          [Landmark,'Başkent',capitalNames.join(', ')],[Mountain,'Yüzölçümü',new Intl.NumberFormat('tr').format(item.area)+' km²'],[Languages,'Diller',countryLanguages.join(', ')],[Banknote,'Para Birimi',item.currencies.map(v=>new Intl.DisplayNames(['tr'],{type:'currency'}).of(v)??v).join(', ')],[Globe2,'Kıta',item.regions.join(' & ')],[Building2,'Nüfus',populationById[item.id]?new Intl.NumberFormat('tr').format(populationById[item.id].value)+' ('+populationById[item.id].year+')':'']
        ].map(([Icon,label,value])=>{const Glyph=Icon as typeof Landmark;return <div key={String(label)}><Glyph size={20}/><small>{String(label)}</small><strong>{value?String(value):'Bilgi yok'}</strong></div>;})}</div></section>}
        {item.kind!=='country'&&<section className="facts"><h2>Konum Bilgisi</h2><div className="facts-grid"><div><MapPin size={20}/><small>Koordinatlar</small><strong>{item.lat.toFixed(3)}°, {item.lon.toFixed(3)}°</strong></div><div><Globe2 size={20}/><small>Ülke</small><strong>{country?.name}</strong></div>{item.kind==='place'&&item.cityId&&<div><Building2 size={20}/><small>Şehir</small><Link to={'/city/'+item.cityId}>{catalog.byRef.get('city:'+item.cityId)?.name}</Link></div>}</div></section>}
      </>}
      {(tab==='Keşfedilecek Yerler'||item.kind==='city'&&nearby.length>0)&&<section><h2>{item.kind==='city'?'Yakındaki Keşifler':'Öne Çıkan Yerler'}</h2>{places.length?<div className="featured-grid">{places.map(p=><Card item={p} compact key={p.id}/>)}</div>:<Empty title="Bu konum için yer kaydı henüz yok"/>}</section>}
      {tab==='Kültür'&&<section><h2>Kültür</h2>{places.filter(p=>p.category==='Kültür').map(p=><ItemRow key={p.id} item={p}/>)}{!places.some(p=>p.category==='Kültür')&&<Empty title="Kültür içeriği henüz eklenmedi"/>}</section>}
      <div className="detail-actions">
        {item.kind==='country'?<><Link className="button primary" to={'/?gorunum=3D&konum='+encodeURIComponent(keyOf(item))}><Globe2 size={19}/>3D Kürede Gör</Link><button className="button secondary" onClick={()=>setDialog('route')}><Bookmark size={18}/>Yolculuğuma Ekle</button></>:<><button className="button primary" onClick={()=>setDialog('route')}><Route size={19}/>Rotaya Ekle</button><Link className="button secondary" to={'/?konum='+encodeURIComponent(keyOf(item))}><MapPin size={18}/>Haritada Gör</Link></>}
        <button className="button secondary" onClick={()=>setDialog('collection')}><Sparkles size={17}/>Koleksiyona Ekle</button>
      </div>
      {(tab==='Şehirler'||item.kind==='city')&&<section><h2>{item.kind==='city'?'İlgili Şehirler':'Şehirler'}</h2>{cities.slice(0,item.kind==='city'?5:100).map(i=><ItemRow key={i.id} item={i}/>)}</section>}
      <div className="status-control"><label>Keşif durumum<select value={current} onChange={e=>void setStatus(ref,e.target.value as typeof current)}><option value="">Henüz keşfetmedim</option>{statuses.map(s=><option key={s}>{s}</option>)}</select></label><Link to={'/ziyaretler?konum='+encodeURIComponent(keyOf(item))}>Ziyaret kaydı ekle</Link></div>
      {message&&<p role="status">{message}</p>}
      <details className="sources"><summary>Kaynaklar</summary><p>Veri alımı {item.verified}</p>{[...item.sources,...(item.kind==='country'&&populationById[item.id]?['https://data.worldbank.org/indicator/SP.POP.TOTL']:[])].map(url=><a key={url} href={url} target="_blank" rel="noreferrer">{new URL(url).hostname}</a>)}<Link to="/hakkinda">Veri ve fotoğraf atıfları</Link></details>
    </div>
    {dialog&&<Dialog title={dialog==='route'?'Rotaya Ekle':dialog==='collection'?'Koleksiyona Ekle':'Destinasyonu paylaş'} onClose={()=>setDialog('')}>
      {dialog==='route'&&<div className="form-stack">{state.journeys.filter(j=>!j.archived).map(j=><button className="button secondary" key={j.id} onClick={()=>void edit(s=>{const value=s.journeys.find(r=>r.id===j.id);if(value&&!value.stops.some(r=>keyOf(r)===keyOf(ref)))value.stops.push(ref);}).then(()=>{setDialog('');setMessage('Destinasyon rotaya eklendi.');})}>{j.title}</button>)}<button className="button primary" onClick={()=>{const value=blankJourney();value.stops=[ref];void edit(s=>{s.journeys.push({...value,title:item.name+' rotası'});}).then(()=>nav('/rota/'+value.id));}}>Yeni rota oluştur</button></div>}
      {dialog==='collection'&&<div className="form-stack">{state.collections.map(c=><button className="button secondary" key={c.id} onClick={()=>void edit(s=>{const value=s.collections.find(r=>r.id===c.id);if(value&&!value.items.some(r=>keyOf(r)===keyOf(ref)))value.items.push(ref);}).then(()=>{setDialog('');setMessage('Destinasyon koleksiyona eklendi.');})}>{c.title}</button>)}<Link className="button primary" to={'/koleksiyonlar?konum='+encodeURIComponent(keyOf(item))}>Yeni koleksiyon oluştur</Link></div>}
      {dialog==='share'&&<label>Bağlantı<input readOnly value={location.href} onFocus={e=>e.currentTarget.select()}/></label>}
    </Dialog>}
  </main>;
}
