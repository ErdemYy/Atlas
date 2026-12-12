import React,{Component,Suspense,lazy,useEffect,useState,type ReactNode} from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter,Link,NavLink,Route,Routes,useLocation } from 'react-router-dom';
import { ChartNoAxesColumnIncreasing,Compass,Map,UserRound,WifiOff } from 'lucide-react';
import '@fontsource-variable/dm-sans';
import '@fontsource-variable/fraunces';
import { CatalogContext,loadCatalog,type Catalog } from './catalog';
import Discovery from './Discovery';
import { Brand,Empty } from './ui';
import './styles.css';
import './install';

const Detail=lazy(()=>import('./Detail'));
const Journeys=lazy(()=>import('./Journeys').then(m=>({default:m.Journeys})));
const TravelMap=lazy(()=>import('./Journeys').then(m=>({default:m.TravelMap})));
const RouteLibrary=lazy(()=>import('./Journeys').then(m=>({default:m.Routes})));
const RouteDetail=lazy(()=>import('./Journeys').then(m=>({default:m.RouteDetail})));
const Records=lazy(()=>import('./Personal').then(m=>({default:m.Records})));
const Collections=lazy(()=>import('./Personal').then(m=>({default:m.Collections})));
const Profile=lazy(()=>import('./Profile'));
const Progress=lazy(()=>import('./Profile').then(m=>({default:m.Progress})));
const SettingsPage=lazy(()=>import('./Profile').then(m=>({default:m.SettingsPage})));
const Onboarding=lazy(()=>import('./Profile').then(m=>({default:m.Onboarding})));
const About=lazy(()=>import('./Profile').then(m=>({default:m.About})));
const Quiz=lazy(()=>import('./Quiz'));
const DataPage=lazy(()=>import('./DataPage'));
const ShareCard=lazy(()=>import('./Share'));
const links=[['/','Keşfet',Compass],['/yolculuklar','Yolculuklar',Map],['/ilerleme','İlerleme',ChartNoAxesColumnIncreasing],['/profil','Profil',UserRound]] as const;

class Boundary extends Component<{children:ReactNode},{failed:boolean}>{
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  render(){return this.state.failed?<main className="page"><Empty title="Bu ekran yüklenemedi"><a href="/">Keşfet’e dön</a></Empty></main>:this.props.children;}
}
function Status(){
  const [online,setOnline]=useState(navigator.onLine),[update,setUpdate]=useState<ServiceWorker>();
  useEffect(()=>{
    const change=()=>setOnline(navigator.onLine);
    window.addEventListener('offline',change);window.addEventListener('online',change);
    if(import.meta.env.PROD&&'serviceWorker' in navigator){
      void navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).then(reg=>{
        if(reg.waiting&&navigator.serviceWorker.controller)setUpdate(reg.waiting);
        reg.addEventListener('updatefound',()=>{const installing=reg.installing;installing?.addEventListener('statechange',()=>{if(installing.state==='installed'&&navigator.serviceWorker.controller)setUpdate(installing);});});
      }).catch(()=>{});
    }
    return()=>{window.removeEventListener('offline',change);window.removeEventListener('online',change);};
  },[]);
  return <>{!online&&<div className="offline-notice" role="status"><WifiOff size={14}/>Çevrimdışı</div>}{update&&<div className="update-notice" role="status"><span>Atlas güncellemesi hazır. Açık düzenlemelerini kaydettikten sonra yükleyebilirsin.</span><button className="button secondary" onClick={()=>{navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});update.postMessage('ATLAS_UPDATE');}}>Güncelle</button></div>}</>;
}
function Shell(){
  const location=useLocation();
  useEffect(()=>{window.scrollTo(0,0);},[location.pathname]);
  const home=location.pathname==='/';
  const journey=['/rotalar','/rota/','/haritam','/ziyaretler','/gunluk','/koleksiyonlar'].some(p=>location.pathname.startsWith(p));
  return <div className="shell"><a href="#app-content" className="skip">İçeriğe geç</a><aside className="sidebar"><Brand/><nav className="desktop-nav" aria-label="Ana menü">{links.map(([path,label,Icon])=><NavLink to={path} key={path} end={path==='/'} className={({isActive})=>isActive||(path==='/yolculuklar'&&journey)?'active':''}><Icon size={20} strokeWidth={1.65}/>{label}</NavLink>)}</nav><div className="side-footer"><Link to="/hakkinda">Atlas Hakkında</Link><span>Dünyayı Keşfet.</span></div></aside>
  <div id="app-content" className={'app-content'+(home?' home-content':'')}><Boundary key={location.pathname}><Suspense fallback={<main className="page loading" role="status">Atlas hazırlanıyor…</main>}><Routes>
  <Route path="/" element={<Discovery/>}/><Route path="/yolculuklar" element={<Journeys/>}/><Route path="/haritam" element={<TravelMap/>}/><Route path="/rotalar" element={<RouteLibrary/>}/><Route path="/rota/:id" element={<RouteDetail key={location.pathname}/>}/><Route path="/koleksiyonlar" element={<Collections/>}/><Route path="/ziyaretler" element={<Records type="visit"/>}/><Route path="/gunluk" element={<Records type="journal"/>}/><Route path="/ilerleme" element={<Progress/>}/><Route path="/profil" element={<Profile/>}/><Route path="/ayarlar" element={<SettingsPage/>}/><Route path="/basla" element={<Onboarding/>}/><Route path="/hakkinda" element={<About/>}/><Route path="/veriler" element={<DataPage/>}/><Route path="/paylas" element={<ShareCard/>}/><Route path="/quiz" element={<Quiz/>}/><Route path="/:kind/:id" element={<Detail key={location.pathname}/>}/><Route path="*" element={<main className="page"><Empty title="Sayfa bulunamadı"><Link to="/">Keşfet’e dön</Link></Empty></main>}/>
  </Routes></Suspense></Boundary></div>
  <nav className="bottom-nav" aria-label="Ana gezinme">{links.map(([path,label,Icon])=><NavLink to={path} key={path} end={path==='/'} className={({isActive})=>isActive||(path==='/yolculuklar'&&journey)?'active':''}><Icon size={21} strokeWidth={1.65}/><span>{label}</span></NavLink>)}</nav><Status/></div>;
}
function App(){
  const [catalog,setCatalog]=useState<Catalog>(),[error,setError]=useState(false);
  useEffect(()=>{let live=true;void loadCatalog().then(c=>{if(live)setCatalog(c);},()=>{if(live)setError(true);});return()=>{live=false;};},[]);
  if(!catalog)return <main className="startup" role="status"><img src="/icons/symbol.svg" alt="" width="48"/><p>{error?'Coğrafi kütüphane yüklenemedi.':'Atlas hazırlanıyor…'}</p>{error&&<button className="button primary" onClick={()=>location.reload()}>Yeniden dene</button>}</main>;
  return <CatalogContext.Provider value={catalog}><BrowserRouter><Shell/></BrowserRouter></CatalogContext.Provider>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
