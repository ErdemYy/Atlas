import { version } from '../package.json';
import { useState,useSyncExternalStore } from 'react';
import { ArrowUpRight, BookOpen, ChevronRight, Compass, Database, Globe2, Info, MapPin, Settings, UserRound } from 'lucide-react';
import { Link,useNavigate } from 'react-router-dom';
import { continents,useCatalog } from './catalog';
import { edit,layers,type Preferences } from './store';
import { stats,useStateData } from './state';
import { Brand,Empty } from './ui';
import { MediaImage,sanitizeImage } from './media';
import WorldView from './WorldView';
import { canInstall,installAtlas,subscribeInstall } from './install';

export function ProgressRing({number}:{number:number}){
  const pct=number*100/195;
  return <div className="ring" role="img" aria-label={number+' / 195 ülke'} style={{'--pct':pct+'%'} as React.CSSProperties}><span>{new Intl.NumberFormat('tr',{style:'percent',maximumFractionDigits:1}).format(number/195)}</span></div>;
}
export function Progress(){
  const catalog=useCatalog(),state=useStateData(),data=stats(state,catalog);
  const years=new Map<string,number>();
  state.visits.filter(v=>v.start).forEach(v=>{const year=v.start.slice(0,4);years.set(year,(years.get(year)??0)+1);});
  const list=[['Ziyaret edilen şehir',data.cities],['Ziyaret edilen yer',data.places],['Planlanan destinasyon',data.planned],['Tamamlanan rota',data.completed],['Çözülen test',state.quiz.length]];
  return <main className="page"><header className="page-header"><h1>Keşif İlerlemem</h1><Link className="button secondary" to="/paylas">Paylaşım Kartı <ArrowUpRight size={16}/></Link></header><div className="progress-grid"><section className="surface progress-card"><ProgressRing number={data.countries.size}/><div><h2>Ziyaret Edilen Ülkeler</h2><strong>{data.countries.size} / 195</strong><p>193 BM üyesi ve iki gözlemci devleti kapsar.</p></div></section><section className="surface progress-card"><ProgressRing number={data.digital.size}/><div><h2>Dijital Keşif</h2><strong>{data.digital.size} / 195</strong></div></section></div>
  <section className="surface stats-section"><h2>Keşif İstatistikleri</h2><div className="stats-grid">{list.map(([label,n])=><div key={label}><strong>{n}</strong><small>{label}</small></div>)}</div></section>
  <section className="surface stats-section"><h2>Kıtalara Göre Ziyaret</h2>{continents.filter(x=>x!=='Antarktika').map(region=>{const members=catalog.countries.filter(c=>c.regions.includes(region));const count=members.filter(c=>data.countries.has(c.id)).length;return <div className="bar-row" key={region}><span>{region}</span><progress value={count} max={members.length} aria-label={region}/><small>{count} / {members.length}</small></div>;})}</section>
  <section className="surface stats-section"><h2>Yıllık Seyahat Geçmişi</h2>{years.size?<ul className="quiz-history">{[...years.entries()].sort().map(([year,n])=><li key={year}>{year}<strong>{n} ziyaret</strong></li>)}</ul>:<Empty title="Tarihli ziyaret kaydı yok"/>}</section></main>;
}
const menu=[['/ziyaretler','Seyahat Geçmişim',MapPin],['/koleksiyonlar','Koleksiyonlarım',BookOpen],['/quiz','Coğrafya Testleri',Compass],['/ayarlar','Dünya Küresi Ayarları',Globe2],['/veriler','Verilerim',Database],['/hakkinda','Atlas Hakkında',Info]] as const;
export default function Profile(){
  const state=useStateData(),catalog=useCatalog(),data=stats(state,catalog);
  const [name,setName]=useState<string>(),[bio,setBio]=useState<string>(),[file,setFile]=useState<File>(),[remove,setRemove]=useState(false);
  const [editing,setEditing]=useState(false),[status,setStatus]=useState(''),[busy,setBusy]=useState(false);
  return <main className="page"><header className="page-header"><h1>Profilim</h1><Link className="icon" to="/ayarlar" aria-label="Ayarlar"><Settings size={21}/></Link></header><div className="surface profile-card"><div className="profile-info"><div className="avatar">{state.profile.photoId?<MediaImage id={state.profile.photoId} alt="Profil fotoğrafı"/>:<UserRound size={35} strokeWidth={1.35}/>}</div><div><h2>{state.profile.name||'Atlas Profilim'}</h2>{state.profile.bio&&<p>{state.profile.bio}</p>}<button className="text-button" onClick={()=>{setEditing(!editing);setStatus('');}}>{editing?'Düzenlemeyi kapat':'Profili Düzenle'}</button>{!state.profile.onboarded&&<Link className="profile-intro" to="/basla">Atlas’a başla</Link>}</div></div><div className="profile-stats"><div><strong>{data.countries.size}</strong><small>Ziyaret Edilen Ülke</small></div><div><strong>{data.cities}</strong><small>Ziyaret Edilen Şehir</small></div><div><strong>{state.collections.length}</strong><small>Koleksiyon</small></div></div></div>
  {editing&&<form className="surface form-stack" onSubmit={e=>{e.preventDefault();setStatus('');setBusy(true);void (async()=>{try{const image=file?await sanitizeImage(file):undefined;await edit(s=>{s.profile={...s.profile,name:(name??state.profile.name).trim(),bio:(bio??state.profile.bio).trim(),photoId:image?.id??(remove?undefined:s.profile.photoId)};},image?[image]:[]);setEditing(false);setFile(undefined);setRemove(false);setName(undefined);setBio(undefined);setStatus('Profil kaydedildi.');}catch(error){setStatus(error instanceof Error?error.message:'Profil kaydedilemedi.');}finally{setBusy(false);}})();}}><label>İsim<input value={name??state.profile.name} maxLength={120} onChange={e=>setName(e.target.value)}/></label><label>Kısa açıklama<textarea value={bio??state.profile.bio} maxLength={600} onChange={e=>setBio(e.target.value)}/></label><label>Profil fotoğrafı<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{setFile(e.target.files?.[0]);setRemove(false);}}/></label>{state.profile.photoId&&<label className="check"><input type="checkbox" checked={remove} onChange={e=>{setRemove(e.target.checked);setFile(undefined);}}/> Mevcut fotoğrafı kaldır</label>}<button className="button primary" disabled={busy}>Profili Kaydet</button></form>}{status&&<p role="status">{status}</p>}
  <Link className="surface progress-card profile-progress" to="/ilerleme"><ProgressRing number={data.countries.size}/><div><h2>Keşif İlerlemen</h2><p>{data.countries.size} / 195 ülke</p></div><ChevronRight size={19}/></Link>
  <nav className="profile-menu" aria-label="Profil menüsü">{menu.map(([path,title,Icon])=><Link to={path} key={path}><Icon size={18}/>{title}<ChevronRight size={17}/></Link>)}</nav>
  </main>;
}
export function SettingsPage(){
  const state=useStateData(),p=state.preferences;
  const change=(partial:Partial<Preferences>)=>void edit(s=>{Object.assign(s.preferences,partial);});
  return <main className="page"><header className="page-header"><h1>Dünya Küresi Ayarları</h1></header><div className="surface form-stack">
  <label>Görünüm<select value={p.atlas?'atlas':'earth'} onChange={e=>change({atlas:e.target.value==='atlas'})}><option value="earth">Gerçekçi Dünya</option><option value="atlas">Minimal coğrafi atlas</option></select></label>
  <label>Varsayılan harita<select value={p.view} onChange={e=>change({view:e.target.value as Preferences['view']})}><option>3D</option><option>2D</option></select></label>
  <label>Varsayılan katman<select value={p.layer} onChange={e=>change({layer:e.target.value as Preferences['layer']})}>{layers.map(l=><option key={l}>{l}</option>)}</select></label>
  <label className="check"><input type="checkbox" checked={p.auto} onChange={e=>change({auto:e.target.checked})}/> Otomatik dönüş</label>
  <label>Dönüş hızı<input type="range" min=".1" max="3" step=".1" value={p.speed} onChange={e=>change({speed:Number(e.target.value)})}/></label>
  <label>Görüntü kalitesi<select value={p.quality} onChange={e=>change({quality:e.target.value as Preferences['quality']})}><option>Dengeli</option><option>Yüksek</option></select></label>
  <label>Mesafe birimi<select value={p.unit} onChange={e=>change({unit:e.target.value as Preferences['unit']})}><option>km</option><option>mi</option></select></label>
  <fieldset><legend>İlgi alanları</legend><div className="region-controls">{['Doğa','Tarih','Kültür','Mimari','Şehirler','Coğrafya','Macera'].map(i=><button className="chip" type="button" aria-pressed={p.interests.includes(i)} key={i} onClick={()=>change({interests:p.interests.includes(i)?p.interests.filter(x=>x!==i):[...p.interests,i]})}>{i}</button>)}</div></fieldset>
  </div></main>;
}
export function Onboarding(){
  const [name,setName]=useState(''),nav=useNavigate();
  const go=(save:boolean)=>void edit(s=>{s.profile.onboarded=true;if(save&&name.trim())s.profile.name=name.trim();}).then(()=>nav('/',{replace:true}));
  return <main className="page onboarding"><Brand/><h1>Dünyayı Keşfet.</h1><WorldView simple/><form className="form-stack" onSubmit={e=>{e.preventDefault();go(true);}}><label>İsmin (isteğe bağlı)<input maxLength={120} value={name} onChange={e=>setName(e.target.value)}/></label><button className="button primary">Başlayalım</button><button className="text-button" type="button" onClick={()=>go(false)}>Şimdilik Atla</button></form></main>;
}
export function About(){
  const install=useSyncExternalStore(subscribeInstall,canInstall);
  return <main className="page"><header className="page-header"><h1>Atlas Hakkında</h1><strong>v{version}</strong></header><div className="surface form-stack"><Brand/><h2>Dünyayı Keşfet.</h2><p>Atlas, kişisel seyahat kayıtlarını cihazında saklayan etkileşimli bir dünya atlasıdır.</p><h2>Ana Ekrana Kur</h2>{install&&<button className="button primary" onClick={()=>void installAtlas().catch(()=>{})}>Atlas’ı Kur</button>}<p><strong>iPhone ve iPad</strong> Safari’de Paylaş menüsünü aç, Ana Ekrana Ekle’ye dokun ve varsa Web Uygulaması Olarak Aç seçeneğini etkinleştir.</p><p><strong>Android</strong> Chrome menüsünde Uygulamayı yükle veya Ana ekrana ekle seçeneğini kullan.</p><p>İlk çevrimiçi açılıştan sonra temel harita, seyahat kayıtları ve metin içerikleri çevrimdışı çalışır. Fotoğraflar görüntülendikçe önbelleğe alınır.</p><h2>Coğrafi Veri ve Görsel Atıfları</h2><p>Natural Earth sınırları fiilî yönetim yaklaşımını kullanır. Tartışmalı sınırlar ve küçük ülkeler veri ölçeğine göre farklı gösterilebilir.</p><a href="https://www.naturalearthdata.com/about/terms-of-use/" target="_blank" rel="noreferrer">Natural Earth · Kamu malı</a><a href="https://www.geonames.org/export/" target="_blank" rel="noreferrer">GeoNames · CC BY 4.0</a><a href="/data/ODbL.txt">Ülke verisi · ODbL</a><a href="/data/countries.json" download>Dönüştürülmüş ülke verisini indir</a><a href="https://svs.gsfc.nasa.gov/2915/" target="_blank" rel="noreferrer">Blue Marble · Reto Stöckli, NASA/GSFC</a><a href="/media/credits.html">Fotoğraf ve yazı tipi lisansları</a></div></main>;
}
