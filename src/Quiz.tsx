import { useMemo,useState } from 'react';
import { ArrowRight,Check,Compass,Flag,Globe2,MapPin } from 'lucide-react';
import { continents,keyOf,useCatalog,type Catalog,type Item } from './catalog';
import { edit,newId,now } from './store';
import { useStateData } from './state';
import { Empty } from './ui';
import WorldView from './WorldView';
import CountryFlag from './Flag';

type Question={id:string;text:string;correct:string;options:string[];explanation:string;ref:string;source:string;mode:string};
const modes=['Başkent Testi','Bayrağı Tanı','Ülkeyi Bul','Kıtalar','Dünya Kültürü','Karışık Test'] as const;
function shuffle<T>(value:T[]){
  const next=[...value];
  for(let i=next.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[next[i],next[j]]=[next[j],next[i]];}
  return next;
}
export function questions(catalog:Catalog):Question[]{
  const countries=catalog.countries;
  const list:Question[]=[];
  function add(id:string,text:string,correct:string,choices:string[],explanation:string,ref:string,source:string,mode:string){
    const options=[correct,...new Set(choices.filter(c=>c!==correct))].slice(0,4);
    if(options.length===4)list.push({id,text,correct,options,explanation,ref,source,mode});
  }
  countries.forEach((c,index)=>{
    const others=[...countries.slice(index+7),...countries.slice(0,index+7)].filter(o=>o.id!==c.id);
    const cap=c.capitals[0];
    if(c.capitals.length===1&&cap&&!['IL','PS','NR','NL','MY','ID','KR','SD','YE','CH'].includes(c.id))add('capital-'+c.id,c.name+' için kaynakta belirtilen başkent hangisi?',cap,others.flatMap(o=>o.capitals),c.name+' için kaynakta '+cap+' başkent olarak listelenir.','country:'+c.id,c.sources[0],modes[0]);
    add('flag-'+c.id,'Bu bayrak hangi ülkeye ait?',c.name,others.map(o=>o.name),c.name+' bayrağı.','country:'+c.id,c.sources[0],modes[1]);
    if(c.regions.length===1&&!['EG','ID','GE','AZ','CY','AM','ES','FR','DK','UZ'].includes(c.id))add('region-'+c.id,c.name+' Atlas’ta hangi kıtada listelenir?',c.region,continents,c.name+', Atlas’ın bölge düzeninde '+c.region+' grubunda yer alır.','country:'+c.id,c.sources[0],modes[3]);
  });
  catalog.places.filter(p=>p.category==='Kültür').forEach(p=>{
    const country=catalog.byRef.get('country:'+p.countryId);
    if(country)add('culture-'+p.id,p.name+' hangi ülkede bulunur?',country.name,countries.slice(21,30).map(c=>c.name),p.description??p.name,'place:'+p.id,p.sources[0],modes[4]);
  });
  return list;
}
export default function Quiz(){
  const catalog=useCatalog(),state=useStateData();
  const pool=useMemo(()=>questions(catalog),[catalog]);
  const [mode,setMode]=useState('');
  const [round,setRound]=useState<Question[]>([]);
  const [index,setIndex]=useState(0);
  const [picked,setPicked]=useState('');
  const [score,setScore]=useState(0);
  const [done,setDone]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const q=round[index];
  const start=(name:string)=>{
    const eligible=name===modes[2]?['JP','BR','TR','AU','CA','IN','IT','EG','NO','PE'].map(id=>catalog.byRef.get('country:'+id)).filter((i):i is Item=>!!i).map(i=>({id:'map-'+i.id,text:i.name+' haritada nerede?',correct:i.id,options:[],explanation:i.name+' için seçilen konum kürede odaklandı.',ref:keyOf(i),source:i.sources[0],mode:name})):pool.filter(x=>name===modes[5]||x.mode===name);
    setMode(name);setRound(shuffle(eligible).slice(0,5).map(x=>({...x,options:shuffle(x.options)})));setIndex(0);setScore(0);setPicked('');setDone(false);setError('');
  };
  const answer=(value:string)=>{if(picked)return;setPicked(value);if(value===q.correct)setScore(s=>s+1);};
  const next=async()=>{
    if(index+1<round.length){setIndex(index+1);setPicked('');return;}
    setBusy(true);
    try{await edit(s=>{s.quiz.push({id:newId(),mode,date:now(),score,total:round.length});});setDone(true);}
    catch{setError('Quiz sonucu kaydedilemedi. Yeniden dene.');}finally{setBusy(false);}
  };
  return <main className="page quiz"><header className="page-header"><h1>Coğrafya Testleri</h1>{mode&&<button className="button secondary" onClick={()=>setMode('')}>Testlere dön</button>}</header>
  {!mode&&<><div className="quiz-grid">{modes.map((m,i)=>{const Icon=[MapPin,Flag,Globe2,Globe2,Compass,Check][i];return <button className="surface quiz-mode" key={m} onClick={()=>start(m)}><Icon size={24}/><strong>{m}</strong><ArrowRight size={17}/></button>;})}</div><h2>Test Geçmişi</h2>{state.quiz.length?<ul className="quiz-history">{[...state.quiz].reverse().map(a=><li key={a.id}>{a.mode}<strong>{a.score} / {a.total}</strong></li>)}</ul>:<Empty title="Tamamlanmış test yok"/>}</>}
  {mode&&q&&!done&&<section className="surface quiz-question"><small>{mode} · {index+1} / {round.length}</small>{q.mode===modes[1]&&<CountryFlag className="quiz-flag" code={q.ref.slice(8)}/>}<h2>{q.text}</h2>{mode===modes[2]?<><WorldView key={index} mode="2D" quiz initialFocus={picked?catalog.byRef.get(q.ref):undefined} onSelect={i=>{if(i.kind==='country')answer(i.id);}}/><label>Listeden yanıtla<select aria-label="Test yanıtı" disabled={!!picked} value={picked} onChange={e=>answer(e.target.value)}><option value="">Ülke seç</option>{catalog.countries.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label></>:<div className="quiz-options">{q.options.map(option=><button className="button secondary" key={option} disabled={!!picked} data-answer={picked?option===q.correct?'correct':picked===option?'incorrect':undefined:undefined} onClick={()=>answer(option)}>{option}</button>)}</div>}
  {picked&&<div className="quiz-feedback" role="status"><strong>{picked===q.correct?'Doğru yanıt':'Yanlış yanıt'}</strong><p>{q.explanation}</p><a href={q.source} target="_blank" rel="noreferrer">Kaynak</a><button className="button primary" disabled={busy} onClick={()=>void next()}>{index+1===round.length?'Sonucu Gör':'Sonraki Soru'}<ArrowRight size={17}/></button>{error&&<p role="alert">{error}</p>}</div>}</section>}
  {done&&<section className="surface quiz-result"><Compass size={40}/><h2>Test Tamamlandı</h2><strong>{score} / {round.length}</strong><button className="button primary" onClick={()=>start(mode)}>Yeniden dene</button></section>}
  </main>;
}
