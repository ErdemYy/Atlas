import { lazy,Suspense,useEffect,useMemo,useState } from 'react';
import { Crosshair, Layers3, RotateCcw, ArrowUpRight, Play, Pause, MapPin, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { keyOf,linkTo,photo,subtitle,useCatalog,type Item,type Point } from './catalog';
import Flag from './Flag';
import { findCountry,getWorld,type World } from './geo';
import { layers,type Layer } from './store';
import { stats,useStateData,visited } from './state';
import Map2D from './Map2D';
function UnavailableGlobe({onError}:{onError:()=>void}){
  useEffect(()=>onError(),[onError]);
  return <div/>;
}
const Globe=lazy(()=>import('./Globe').catch(()=>({default:UnavailableGlobe})));
const origin={lat:28,lon:19};
type Props={mode?:'2D'|'3D';simple?:boolean;layer?:Layer;initialFocus?:Point;route?:Point[];onSelect?:(item:Item)=>void;quiz?:boolean};
export default function WorldView({mode,simple=false,layer:explicit,initialFocus,route,onSelect,quiz=false}:Props) {
  const catalog=useCatalog(),state=useStateData();
  const prefs=state.preferences;
  const [world,setWorld]=useState<World>();
  const [detailed,setDetailed]=useState<World>();
  const [boundaryError,setBoundaryError]=useState(false);
  const [error,setError]=useState(false);
  const [glError,setGlError]=useState(false);
  const [view,setView]=useState<'2D'|'3D'>();
  const [layer,setLayer]=useState<Layer>();
  const [focus,setFocus]=useState<Point|undefined>(initialFocus);
  const [selected,setSelected]=useState<Item>();
  const [panel,setPanel]=useState(false);
  const [auto,setAuto]=useState<boolean>();
  useEffect(()=>{let live=true;getWorld().then(data=>{if(live)setWorld(data);},()=>{if(live)setError(true);});return()=>{live=false;};},[]);
  useEffect(()=>{setFocus(initialFocus);},[initialFocus]);
  const currentLayer=layer??explicit??prefs.layer;
  const showBoundaries = currentLayer === 'Sınırlar' && !quiz;
  useEffect(()=>{
    if (!showBoundaries) return;
    let live = true;
    getWorld(true).then(data=>{if(live)setDetailed(data);},()=>{if(live)setBoundaryError(true);});
    return()=>{live=false;};
  },[showBoundaries]);
  const activeWorld = showBoundaries ? detailed ?? world : world;
  const currentView=glError?'2D':view??mode??prefs.view;
  const counts=useMemo(()=>stats(state,catalog),[state,catalog]);
  const travel=useMemo(()=>visited(state),[state]);
  const wishes=useMemo(()=>new Set([...state.saved,...Object.keys(state.statuses).filter(k=>state.statuses[k]==='Gitmek istiyorum')].filter(k=>k.startsWith('country:')).map(k=>k.slice(8))),[state]);
  const planned=useMemo(()=>new Set(Object.keys(state.statuses).filter(k=>k.startsWith('country:')&&state.statuses[k]==='Planladım').map(k=>k.slice(8))),[state]);
  const markers=useMemo(()=>{
    if(quiz)return [];
    if(currentLayer==='Şehirler')return catalog.items.filter(i=>i.kind==='city'&&i.capital).slice(0,55);
    if(currentLayer==='Kültür'||currentLayer==='Doğa')return catalog.items.filter(i=>i.kind==='place'&&i.category===currentLayer);
    if(currentLayer==='Ziyaretler')return catalog.items.filter(i=>travel.has(keyOf(i))||(i.kind==='country'&&counts.countries.has(i.id))).slice(0,100);
    if(currentLayer==='İstek listesi')return catalog.items.filter(i=>state.statuses[keyOf(i)]==='Gitmek istiyorum'||state.saved.includes(keyOf(i))).slice(0,100);
    if(currentLayer==='Sınırlar'||currentLayer==='Rotalar')return [];
    return ['city:g745044','city:g2643743','city:g1850147','city:g5128581','city:g2147714','city:g3369157','city:g3451190','country:EG','country:IT','country:IS'].map(k=>catalog.byRef.get(k)).filter((i):i is Item=>!!i);
  },[catalog,counts,currentLayer,quiz,state,travel]);
  const plannedLine=useMemo(()=>currentLayer==='Rotalar'?state.journeys.find(j=>!j.archived&&j.stops.length>1)?.stops.map(ref=>catalog.byRef.get(keyOf(ref))).filter((i):i is Item=>!!i):undefined,[catalog,currentLayer,state.journeys]);
  const select=(item:Item)=>{if(onSelect){onSelect(item);return;}setSelected(item);};
  return <section className={simple?'world simple':'world'} aria-label="Dünya haritası">
    {activeWorld ? currentView==='3D'? <Suspense fallback={<Map2D world={activeWorld} catalog={catalog} markers={markers} select={select} visited={new Set()} wishes={new Set()} planned={new Set()}/>}><Globe world={activeWorld} markers={markers} focus={focus??origin} atlas={prefs.atlas} auto={auto??prefs.auto} speed={prefs.speed} quality={prefs.quality} route={route??plannedLine} onMarker={select} onPick={point=>{const country=findCountry(activeWorld,catalog,point);if(country)select({...country,kind:'country'});else setSelected(undefined);}} onError={()=>setGlError(true)}/></Suspense> : <Map2D world={activeWorld} catalog={catalog} markers={markers} select={select} visited={currentLayer==='Ziyaretler'?counts.countries:new Set()} wishes={currentLayer==='İstek listesi'?wishes:new Set()} planned={currentLayer==='Rotalar'?planned:new Set()} route={route??plannedLine} focus={focus}/> : <div className="world-loading" role="status">{error?'Harita yüklenemedi. Ülke ve şehirleri aramadan açabilirsin.':'Dünya hazırlanıyor…'}</div>}
    {!simple&&<><div className="globe-tools">
      <button className="icon" aria-label="Başlangıç görünümü" onClick={()=>{setFocus({...origin});setSelected(undefined);if(currentView==='2D')setFocus(undefined);}}><Crosshair size={18}/></button>
      <button className="icon" aria-label="Harita katmanları" aria-expanded={panel} onClick={()=>setPanel(!panel)}><Layers3 size={18}/></button>
      <button className="icon map-mode" aria-label={currentView==='3D'?'2D haritaya geç':'3D küreye geç'} disabled={glError} onClick={()=>setView(currentView==='3D'?'2D':'3D')}>{currentView}</button>
      {currentView==='3D'&&<button className="icon" aria-label={(auto??prefs.auto)?'Otomatik dönüşü durdur':'Otomatik dönüşü başlat'} onClick={()=>setAuto(!(auto??prefs.auto))}>{(auto??prefs.auto)?<Pause size={16}/>:<Play size={16}/>}</button>}
    </div>{panel&&<div className="layer-panel"><strong>Harita katmanları</strong>{layers.map(l=><button type="button" aria-pressed={l===currentLayer} key={l} onClick={()=>{setLayer(l);setPanel(false);}}>{l}</button>)}</div>}</>}
    {!simple&&!selected&&!quiz&&!showBoundaries&&<span className="map-hint"><RotateCcw size={14}/>{currentView==='3D'?'Döndür · Yakınlaştır · Keşfet':'Kaydır · Yakınlaştır · Keşfet'}</span>}
    {glError&&<span className="fallback-label">2D harita etkin</span>}
    {selected&&<div className="selection"><img alt="" src={photo(selected.image)}/><div><strong className="selected-title">{selected.kind==='country'&&<Flag code={selected.id} hidden/>}{selected.name}</strong><small>{'capitals' in selected&&selected.capitals[0]?selected.capitals[0]+' · ':''}{subtitle(selected,catalog)}</small><Link to={linkTo(selected)}>{selected.kind==='country'?'Ülkeyi Keşfet':'Detayı Aç'} <ArrowUpRight size={13}/></Link></div><button className="icon" aria-label="Seçimi kapat" onClick={()=>setSelected(undefined)}><X size={16}/></button></div>}
    {!simple&&<details className="map-access"><summary><MapPin size={13}/> Listeden seç</summary><label>Ülke veya şehir<select value="" onChange={e=>{const item=catalog.byRef.get(e.target.value);if(item){const details=e.currentTarget.closest("details");if(details){details.open=false;details.querySelector("summary")?.focus();}setFocus(item);select(item);}}}><option value="">Konum seç</option>{catalog.items.filter(i=>i.kind!=='place').map(i=><option value={keyOf(i)} key={keyOf(i)}>{i.name}</option>)}</select></label></details>}
    {showBoundaries&&<details className="boundary-legend">
      <summary>{detailed?'Sınır lejantı · 1:10 milyon':boundaryError?'Temel sınırlar etkin':'Ayrıntılı sınırlar hazırlanıyor'}</summary>
      <ul><li data-boundary="international">Uluslararası sınır</li><li data-boundary="administrative">Diğer idari ayrımlar</li><li data-boundary="disputed">Tartışmalı veya belirsiz hat</li><li data-boundary="claim">Ayrı toprak iddiası çizgisi</li></ul>
      <a href="https://www.naturalearthdata.com/about/disputed-boundaries-policy/" target="_blank" rel="noreferrer">Natural Earth sınır politikası <ArrowUpRight size={12}/></a>
    </details>}
    <a className="map-credit" href="https://www.naturalearthdata.com/about/terms-of-use/" target="_blank" rel="noreferrer">Natural Earth</a>
  </section>;
}
