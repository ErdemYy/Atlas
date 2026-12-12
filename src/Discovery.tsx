import { useMemo,useState } from 'react';
import { ArrowRight,ArrowUpRight,Compass,Globe2,MapPin,Search,SlidersHorizontal,UserRound,X } from 'lucide-react';
import { Link,useSearchParams } from 'react-router-dom';
import { continents,hasPhoto,keyOf,linkTo,localDay,normalize,photo,search,subtitle,useCatalog,type Item } from './catalog';
import { Brand,Card,Empty,ItemRow,SectionTitle,Segments } from './ui';
import WorldView from './WorldView';
import { useStateData } from './state';

const filters=['Keşfet','Ülkeler','Şehirler','Doğa','Kültür'] as const;
const featuredKeys=['country:TR','country:IT','country:JP'];
export default function Discovery() {
  const catalog=useCatalog();
  const prefs=useStateData().preferences;
  const [params,setParams]=useSearchParams();
  const [query,setQuery]=useState('');
  const [showFilters,setShowFilters]=useState(false);
  const active=filters.find(f=>f===params.get('kategori'))??'Keşfet';
  const region=params.get('bolge')??'';
  const target=catalog.byRef.get(params.get('konum')??'');
  const featured=featuredKeys.map(k=>catalog.byRef.get(k)).filter((i):i is Item=>!!i);
  const daily=[...featured,...catalog.items.filter(i=>i.kind==='place'&&i.description&&hasPhoto(i.image))];
  const themed=daily.filter(i=>i.kind==='place'&&prefs.interests.some(x=>x===i.category||(i.category==='Kültür'&&['Tarih','Mimari'].includes(x))));
  const dailyPool=themed.length?themed:daily;
  const day=dailyPool[localDay()%dailyPool.length];
  const matches=useMemo(()=>search(catalog,query),[catalog,query]);
  const library=region?catalog.items.filter(i=>{
    const c=i.kind==='country'?i:catalog.byRef.get('country:'+i.countryId);
    return c&&'regions' in c&&c.regions.includes(region);
  }):catalog.items;
  const filtered=library.filter(i=>active==='Keşfet'?i.kind==='country':active==='Ülkeler'?i.kind==='country':active==='Şehirler'?i.kind==='city':i.kind==='place'&&i.category===active);
  const setFilter=(key:string,value:string)=>setParams(prev=>{const p=new URLSearchParams(prev);if(value)p.set(key,value);else p.delete(key);return p;});
  const searchOpen=!!query.trim();
  const showLibrary=active!=='Keşfet'||!!region;
  return <main className="discovery">
    <header className="mobile-head"><Brand/><Link className="icon profile-link" aria-label="Profil" to="/profil"><UserRound size={20}/></Link></header>
    <div className="discovery-main">
      <div className="discover-left">
        <div className="intro"><p className="hello">Merhaba,</p><h1>Dünyayı keşfetmeye hazır mısın?</h1></div>
        <div className="search-line"><label className="search-field"><Search size={20}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Ülke, şehir veya yer ara..." aria-label="Ülke, şehir veya yer ara"/>{query&&<button className="plain-icon" aria-label="Aramayı temizle" onClick={()=>setQuery('')}><X size={17}/></button>}</label><button className="icon filter-toggle" aria-label="Bölge filtreleri" aria-expanded={showFilters} onClick={()=>setShowFilters(!showFilters)}><SlidersHorizontal size={18}/></button></div>
        <Segments values={filters} current={active} onChange={v=>setFilter('kategori',v==='Keşfet'?'':v)} label="Keşif kategorileri"/>
        {showFilters&&<div className="region-controls"><button className="chip" aria-pressed={!region} onClick={()=>setFilter('bolge','')}>Tüm Dünya</button>{continents.map(c=><button className="chip" key={c} aria-pressed={region===c} onClick={()=>setFilter('bolge',c)}>{c}</button>)}</div>}
        {searchOpen?<div className="search-results"><h2>Arama sonuçları</h2>{continents.filter(c=>normalize(c).includes(normalize(query))).map(c=><button key={c} className="item-row full" onClick={()=>{setFilter('bolge',c);setQuery('');}}><Globe2 size={20}/>{c}<ArrowUpRight size={16}/></button>)}{(['country','city','place'] as const).map(kind=>{const group=matches.filter(i=>i.kind===kind);return !!group.length&&<section key={kind}><h3>{{country:'Ülkeler',city:'Şehirler',place:'Yerler'}[kind]}</h3>{group.slice(0,18).map(i=><ItemRow item={i} key={keyOf(i)}/>)}</section>;})}{!matches.length&&!continents.some(c=>normalize(c).includes(normalize(query)))&&<Empty title="Sonuç bulunamadı">Başka bir konum adı dene.</Empty>}</div>:
          showLibrary?<section className="library"><SectionTitle title={region||active}/>{region==='Antarktika'&&<p>Antarktika, Güney Kutbu’nu çevreleyen bir kıtadır. Atlas’ın ülke kapsamına dahil değildir.</p>}{region&&region!=='Antarktika'&&<p>{region} bölgesindeki destinasyonlar</p>}{filtered.map(i=><ItemRow item={i} key={keyOf(i)}/>)}{!filtered.length&&region!=='Antarktika'&&<Empty title="Bu filtrede kayıt yok"/>}</section>:<WorldView initialFocus={target} mode={params.get('gorunum')==='3D'?'3D':undefined}/>}
      </div>
      {!searchOpen&&!showLibrary&&<aside className="discover-right">
        <div className="featured"><SectionTitle title="Öne Çıkan Ülkeler" to="/?kategori=Ülkeler"/><div className="featured-grid">{featured.map(item=><Card key={item.id} item={item}/>)}</div></div>
        {day&&<section className="daily"><SectionTitle title="Günün Keşfi"/><Link to={linkTo(day)} className="daily-cover"><img src={photo(day.image)} alt={day.image?day.name:''} loading="lazy"/><span className="daily-cover-copy"><small><MapPin size={13}/>{subtitle(day,catalog)}</small><strong>{day.name}</strong></span><span className="icon"><ArrowRight size={19}/></span></Link><p>{day.description}</p></section>}
        <Link className="discover-quiz" to="/quiz"><span className="quiz-symbol"><Compass size={21}/></span><span><strong>Coğrafya Testleri</strong><small>Dünya bilginizi sınayın</small></span><ArrowUpRight size={17}/></Link>
      </aside>}
    </div>
  </main>;
}
