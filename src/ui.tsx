import { useEffect,useRef,type ReactNode } from 'react';
import { ArrowUpRight,Bookmark,ChevronRight,MapPin,X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { keyOf,linkTo,photo,subtitle,useCatalog,type Item,type Ref } from './catalog';
import { setSaved } from './store';
import { useStateData } from './state';

export function Brand({small=false}:{small?:boolean}) {
  return <Link className={small?'brand small':'brand'} to="/" aria-label="Atlas ana sayfa"><img src="/icons/symbol.svg" width="37" height="37" alt=""/><span>Atlas</span></Link>;
}
export function Empty({title,children}:{title:string;children?:ReactNode}) {
  return <div className="empty"><MapPin size={22} strokeWidth={1.4}/><h3>{title}</h3>{children&&<div>{children}</div>}</div>;
}
export function Dialog({title,children,onClose}:{title:string;children:ReactNode;onClose:()=>void}) {
  const ref=useRef<HTMLDialogElement>(null);
  useEffect(()=>{const d=ref.current;d?.showModal();return()=>d?.close();},[]);
  return <dialog ref={ref} className="dialog" onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===e.currentTarget)onClose();}}><div className="dialog-body"><div className="row-between"><h2>{title}</h2><button className="icon" type="button" aria-label="Kapat" onClick={onClose}><X size={20}/></button></div>{children}</div></dialog>;
}
export function Segments<T extends string>({values,current,onChange,label}:{values:readonly T[];current:T;onChange:(value:T)=>void;label:string}) {
  return <div className="segments" role="group" aria-label={label}>{values.map(value=><button type="button" key={value} className="chip" aria-pressed={value===current} onClick={()=>onChange(value)}>{value}</button>)}</div>;
}
export function Card({item,compact=false}:{item:Item;compact?:boolean}) {
  const catalog=useCatalog(),state=useStateData(),saved=state.saved.includes(keyOf(item));
  return <article className={compact?'destination compact':'destination'}>
    <Link to={linkTo(item)} className="destination-link"><img src={photo(item.image)} alt={item.image?item.name:''} loading="lazy"/><span className="destination-copy"><strong>{item.name}</strong><span><MapPin size={12}/>{subtitle(item,catalog)}</span></span></Link>
    {!compact&&<button className="card-save" aria-label={saved?'İstek listesinden kaldır':'İstek listesine ekle'} aria-pressed={saved} onClick={()=>void setSaved(item,!saved)}><Bookmark size={16} fill={saved?'currentColor':'none'}/></button>}
  </article>;
}
export function ItemRow({item}:{item:Item}) {
  const catalog=useCatalog();
  return <Link className="item-row" to={linkTo(item)}><img src={photo(item.image)} alt="" loading="lazy"/><span><strong>{item.name}</strong><small>{subtitle(item,catalog)}</small></span><ChevronRight size={17}/></Link>;
}
export function SectionTitle({title,to,action='Tümünü Gör'}:{title:string;to?:string;action?:string}) {
  return <div className="section-title"><h2>{title}</h2>{to&&<Link to={to}>{action} <ArrowUpRight size={15}/></Link>}</div>;
}
export function DestinationPicker({onPick,label='Destinasyon ekle'}:{onPick:(ref:Ref)=>void;label?:string}) {
  const catalog=useCatalog();
  return <label>{label}<select value="" onChange={e=>{const item=catalog.byRef.get(e.target.value);if(item)onPick({kind:item.kind,id:item.id});}}><option value="">Ülke, şehir veya yer seç</option>{(['country','city','place'] as const).map(kind=><optgroup key={kind} label={{country:'Ülkeler',city:'Şehirler',place:'Yerler'}[kind]}>{catalog.items.filter(i=>i.kind===kind).map(i=><option key={keyOf(i)} value={keyOf(i)}>{i.name}{i.kind!=='country'?' · '+subtitle(i,catalog):''}</option>)}</optgroup>)}</select></label>;
}
