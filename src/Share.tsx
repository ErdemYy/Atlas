import { useEffect,useState } from 'react';
import { geoNaturalEarth1,geoPath } from 'd3-geo';
import { useCatalog } from './catalog';
import { getWorld } from './geo';
import { stats,useStateData } from './state';
import { download } from './media';

export default function ShareCard(){
  const catalog=useCatalog(),state=useStateData();
  const [type,setType]=useState('Dünya Haritam');
  const [route,setRoute]=useState('');
  const [blob,setBlob]=useState<Blob>();
  const [url,setUrl]=useState('');
  const [error,setError]=useState('');
  useEffect(()=>{if(!blob)return;const handle=URL.createObjectURL(blob);setUrl(handle);return()=>URL.revokeObjectURL(handle);},[blob]);
  const render=async()=>{
    const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;
    const c=canvas.getContext('2d');if(!c)return;
    const summary=stats(state,catalog);
    c.fillStyle='#f5f7f7';c.fillRect(0,0,1080,1350);c.fillStyle='#142b38';c.font='62px Georgia';c.fillText('Atlas',80,122);c.font='24px system-ui';c.fillText('Dünyayı Keşfet',80,173);
    c.font='65px Georgia';c.fillText(type,80,295,920);
    if(type==='Seyahat Kartı'){
      const j=state.journeys.find(j=>j.id===route);
      if(!j){setError('Paylaşmak istediğin rotayı seç.');return;}
      c.font='48px Georgia';c.fillText(j.title,80,400,920);
      c.font='28px system-ui';j.stops.slice(0,12).forEach((s,i)=>c.fillText((i+1)+'. '+(catalog.byRef.get(s.kind+':'+s.id)?.name??'Destinasyon'),85,480+i*53,900));
    }else{
      const world=await getWorld();
      const project=geoNaturalEarth1().fitExtent([[65,385],[1015,890]],{type:'Sphere'});
      const path=geoPath(project,c);
      for(const f of world.countries){
        const record=catalog.byNumeric.get(String(f.id).padStart(3,'0'));
        c.beginPath();path(f);c.fillStyle=record&&summary.countries.has(record.id)?'#247c85':'#c8dade';c.fill();c.strokeStyle='#f5f7f7';c.lineWidth=.55;c.stroke();
      }
      c.fillStyle='#142b38';c.font='42px Georgia';c.fillText(summary.countries.size+' / 195 ülke',80,1010);
      c.font='25px system-ui';c.fillText(summary.cities+' şehir · '+summary.places+' keşif noktası',80,1060);
      c.fillStyle='#536a73';c.font='19px system-ui';c.fillText('Harita verisi Natural Earth',80,1260);
    }
    canvas.toBlob(value=>{if(value)setBlob(value);},'image/png');
  };
  return <main className="page"><header className="page-header"><h1>Keşif Kartları</h1></header><div className="form-stack"><label>Kart türü<select value={type} onChange={e=>{setType(e.target.value);setBlob(undefined);setUrl('');}}>{['Dünya Haritam','Seyahat Kartı','Keşif İlerlemem'].map(t=><option key={t}>{t}</option>)}</select></label>{type==='Seyahat Kartı'&&<label>Rota<select value={route} onChange={e=>{setRoute(e.target.value);setBlob(undefined);setUrl('');}}><option value="">Rota seç</option>{state.journeys.map(j=><option key={j.id} value={j.id}>{j.title}</option>)}</select></label>}<button className="button primary" onClick={()=>{setError('');void render().catch(()=>setError('Kart oluşturulamadı.'));}}>Kartı Önizle</button>{error&&<p role="alert">{error}</p>}{url&&blob&&<><img className="share-preview" src={url} alt="Atlas keşif kartı önizlemesi"/><button className="button secondary" onClick={()=>download(blob,'atlas-kesif.png')}>PNG İndir</button><button className="button secondary" onClick={()=>{const files=[new File([blob],'atlas-kesif.png',{type:'image/png'})];if(navigator.canShare?.({files}))void navigator.share({files}).catch(()=>{});else download(blob,'atlas-kesif.png');}}>Paylaş</button></>}</div></main>;
}
