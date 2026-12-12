import { useEffect,useId,useMemo,useRef,useState } from 'react';
import { geoNaturalEarth1,geoPath } from 'd3-geo';
import { Minus,Plus } from 'lucide-react';
import type { Catalog,Item,Point } from './catalog';
import { boundaryKinds, type World } from './geo';

type Props={world:World;catalog:Catalog;markers:Item[];select:(i:Item)=>void;visited:Set<string>;wishes:Set<string>;planned:Set<string>;route?:Point[];focus?:Point};
export default function Map2D({world,catalog,markers,select,visited,wishes,planned,route,focus}:Props){
  const [zoom,setZoom]=useState(1);
  const svg=useRef<SVGSVGElement>(null);
  const pattern=useId();
  const fingers=useRef(new Map<number,[number,number]>());
  const span=useRef(0);
  const changeZoom=(factor:number)=>setZoom(value=>Math.max(1,Math.min(12,value*factor)));
  useEffect(()=>{
    const el=svg.current;
    if(!el)return;
    const wheel=(e:WheelEvent)=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();changeZoom(Math.exp(-e.deltaY/240));};
    el.addEventListener('wheel',wheel,{passive:false});
    return()=>el.removeEventListener('wheel',wheel);
  },[]);
  useEffect(()=>{setZoom(1);setPan([0,0]);},[focus]);
  const [pan,setPan]=useState([0,0]);
  const project=useMemo(()=>geoNaturalEarth1().fitExtent([[14,15],[786,405]],{type:'Sphere'}),[]);
  const path=useMemo(()=>geoPath(project),[project]);
  const shapes=useMemo(()=>world.countries.map(f=>({path:path(f)??'',country:catalog.byNumeric.get(String(f.id).padStart(3,'0'))})),[world,path,catalog]);
  const drag=useRef<{x:number;y:number;pan:number[];moved:boolean}|null>(null);
  const focusAt=focus ? project([focus.lon,focus.lat]) : null;
  const effectiveZoom=focusAt ? Math.max(2,zoom) : zoom;
  const x=pan[0]+(focusAt ? 400-focusAt[0]*effectiveZoom : (1-effectiveZoom)*400);
  const y=pan[1]+(focusAt ? 210-focusAt[1]*effectiveZoom : (1-effectiveZoom)*210);
  return <div className="map2d" data-boundary-detail={!!world.boundaries}><svg ref={svg} viewBox="0 0 800 420" aria-label="Etkileşimli iki boyutlu dünya haritası"
    onPointerDown={e=>{
      fingers.current.set(e.pointerId,[e.clientX,e.clientY]);
      if(fingers.current.size===1){drag.current={x:e.clientX,y:e.clientY,pan,moved:false};span.current=0;}
      else if(drag.current)drag.current.moved=true;
    }}
    onPointerMove={e=>{
      const d=drag.current;
      if(!d||!fingers.current.has(e.pointerId))return;
      fingers.current.set(e.pointerId,[e.clientX,e.clientY]);
      if(fingers.current.size===2){
        const [a,b]=fingers.current.values();
        const length=Math.hypot(a[0]-b[0],a[1]-b[1]);
        if(span.current>1)changeZoom(length/span.current);
        span.current=length;d.moved=true;return;
      }
      const dx=e.clientX-d.x,dy=e.clientY-d.y;
      if(Math.hypot(dx,dy)>5)d.moved=true;
      if(d.moved){const ratio=800/e.currentTarget.getBoundingClientRect().width;setPan([d.pan[0]+dx*ratio,d.pan[1]+dy*ratio]);}
    }}
    onPointerUp={e=>{fingers.current.delete(e.pointerId);}}
    onPointerLeave={e=>{fingers.current.delete(e.pointerId);}}
    onPointerCancel={e=>{fingers.current.delete(e.pointerId);drag.current=null;}}>
    <defs><pattern id={pattern} width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#abc8cb"/><path d="M0 5L5 0" stroke="#2a747c" strokeWidth=".7"/></pattern></defs>
    <g transform={`translate(${x} ${y}) scale(${effectiveZoom})`}>
    {shapes.map(({path,country},i)=><path key={i} d={path} className={country?'geo-shape interactive':'geo-shape'} style={country&&planned.has(country.id)&&!visited.has(country.id)&&!wishes.has(country.id)?{fill:"url(#"+pattern+")"}:undefined} data-status={country&&(visited.has(country.id)?'visited':wishes.has(country.id)?'wish':planned.has(country.id)?'plan':undefined)} onClick={()=>{if(country&&!drag.current?.moved)select({...country,kind:'country'});}}><title>{country?.name}</title></path>)}
    {world.boundaries&&boundaryKinds.map(kind=><path key={kind} className="atlas-boundary" data-boundary={kind} d={path(world.boundaries![kind])??undefined}/>)}
    {!!route&&route.length>1&&<path className="route-line" d={path({type:'LineString',coordinates:route.map(p=>[p.lon,p.lat])})??undefined}/>}
    {markers.map(item=>{const p=project([item.lon,item.lat]);return p&&<circle key={item.kind+item.id} className="map-marker" cx={p[0]} cy={p[1]} r={4.7/effectiveZoom} onClick={()=>{if(!drag.current?.moved)select(item);}}><title>{item.name}</title></circle>;})}
    </g>
    </svg><div className="map-zoom"><button className="icon" type="button" aria-label="Yakınlaştır" onClick={()=>setZoom(v=>Math.min(v*1.4,12))}><Plus size={18}/></button><button className="icon" type="button" aria-label="Uzaklaştır" onClick={()=>{setZoom(v=>Math.max(v/1.4,1));if(zoom<=1.4)setPan([0,0]);}}><Minus size={18}/></button></div></div>;
}
