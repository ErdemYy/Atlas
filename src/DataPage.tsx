import { useEffect,useState } from 'react';
import { Download,FolderInput,LockKeyhole } from 'lucide-react';
import { clearState,db,edit,now,readState,type State } from './store';
import { makeBackup,readBackup,restoreBackup } from './backup';
import { download } from './media';
import { useStateData } from './state';
import { Dialog } from './ui';
const fmt=(bytes:number|undefined)=>bytes===undefined?'Bilinmiyor':new Intl.NumberFormat('tr',{style:'unit',unit:'megabyte',maximumFractionDigits:2}).format(bytes/1024/1024);
export default function DataPage(){
  const s=useStateData();
  const [sizes,setSizes]=useState<{media:number;usage?:number;quota?:number}>();
  const [action,setAction]=useState<'backup'|'restore'|'erase'|'confirm'|''>('');
  const [encrypted,setEncrypted]=useState(false),[password,setPassword]=useState(''),[file,setFile]=useState<File>();
  const [plan,setPlan]=useState<{input:Awaited<ReturnType<typeof readBackup>>;expected:State}>();
  const [message,setMessage]=useState(''),[busy,setBusy]=useState(false),[phrase,setPhrase]=useState('');
  useEffect(()=>{let live=true;void Promise.all([db.media.toArray(),navigator.storage?.estimate?.().catch(()=>undefined)]).then(([files,estimate])=>{if(live)setSizes({media:files.reduce((n,f)=>n+f.blob.size,0),usage:estimate?.usage,quota:estimate?.quota});}).catch(()=>{});return()=>{live=false;};},[s]);
  function open(type:typeof action){setAction(type);setPassword('');setFile(undefined);setMessage('');setPlan(undefined);setPhrase('');setEncrypted(false);}
  const run=async(fn:()=>Promise<void>)=>{setBusy(true);setMessage('');try{await fn();}catch(error){setMessage(error instanceof Error&&error.name!=='ZodError'?error.message:'Yedek şeması geçersiz veya işlem tamamlanamadı.');}finally{setBusy(false);}};
  const backup=async(pass='')=>{const payload=await makeBackup(pass);download(payload,'atlas-'+new Date().toISOString().slice(0,10)+'.atlasbackup');await edit(x=>{x.lastBackup=now();});setAction('');setMessage('Yedek indirilmeye hazırlandı.');};
  return <main className="page"><header className="page-header"><h1>Verilerim</h1></header><section className="surface form-stack"><p>Kişisel kayıtlar bu tarayıcıda saklanır. Tarayıcı site verilerini temizlerse kayıtların silinebilir.</p><dl className="data-facts"><div><dt>Kişisel kayıtlar</dt><dd>{fmt(new Blob([JSON.stringify(s)]).size)}</dd></div><div><dt>Fotoğraflar</dt><dd>{fmt(sizes?.media)}</dd></div><div><dt>Tarayıcı kullanımı / kota</dt><dd>{fmt(sizes?.usage)} / {fmt(sizes?.quota)}</dd></div><div><dt>Son yedek</dt><dd>{s.lastBackup?new Date(s.lastBackup).toLocaleString('tr'):'Henüz oluşturulmadı'}</dd></div></dl>
  <button className="button primary" onClick={()=>open('backup')}><Download size={18}/>Yedek Oluştur</button><button className="button secondary" onClick={()=>open('restore')}><FolderInput size={18}/>Yedekten Geri Yükle</button><button className="text-button danger" onClick={()=>open('erase')}>Tüm kişisel verileri sil</button>{!action&&message&&<p role="status">{message}</p>}</section>
  {action&&<Dialog title={action==='backup'?'Atlas Yedeği':action==='restore'?'Yedekten Geri Yükle':'Kişisel Verileri Sil'} onClose={()=>{if(!busy)open('');}}>
    {action==='backup'&&<form className="form-stack" onSubmit={e=>{e.preventDefault();void run(()=>backup(encrypted?password:''));}}><label className="check"><input type="checkbox" checked={encrypted} onChange={e=>setEncrypted(e.target.checked)}/><LockKeyhole size={17}/> Parolayla şifrele</label>{encrypted&&<><label>Yedek parolası<input type="password" autoComplete="new-password" minLength={10} maxLength={256} required value={password} onChange={e=>setPassword(e.target.value)}/></label><p>Parolanı unutursan bu yedek açılamayabilir.</p></>}<button className="button primary" disabled={busy}>Yedeği İndir</button></form>}
    {action==='restore'&&!plan&&<form className="form-stack" onSubmit={e=>{e.preventDefault();if(file)void run(async()=>{const expected=await readState();const input=await readBackup(file,password);setPassword('');setPlan({input,expected});});}}><label>Atlas yedek dosyası<input required type="file" accept=".atlasbackup,application/octet-stream" onChange={e=>setFile(e.target.files?.[0])}/></label><label>Parola (şifreli yedek için)<input type="password" autoComplete="off" value={password} maxLength={256} onChange={e=>setPassword(e.target.value)}/></label><button className="button primary" disabled={busy||!file}>Yedeği Doğrula</button></form>}
    {action==='restore'&&plan&&<div className="form-stack"><p>{plan.input.state.visits.length} ziyaret · {plan.input.state.journeys.length} rota · {plan.input.state.collections.length} koleksiyon · {plan.input.images.length} fotoğraf</p><p>Bu yedek mevcut kişisel kayıtların yerine geçecek.</p><button className="button secondary" disabled={busy} onClick={()=>void run(async()=>{download(await makeBackup(),'atlas-mevcut.atlasbackup');})}>Önce Mevcut Verileri İndir</button><button className="button primary" disabled={busy} onClick={()=>void run(async()=>{await restoreBackup(plan.input,plan.expected);open('');setMessage('Yedek geri yüklendi.');})}>Verilerimi Değiştir</button></div>}
    {action==='erase'&&<div className="form-stack"><p>Profil, fotoğraflar ve kişisel seyahat kayıtları bu cihazdan kaldırılacak.</p><button className="button secondary" onClick={()=>open('backup')}>Önce Yedek Oluştur</button><button className="button primary" onClick={()=>open('confirm')}>Silme Onayına Geç</button></div>}
    {action==='confirm'&&<div className="form-stack"><label>Onaylamak için ATLAS yaz<input value={phrase} onChange={e=>setPhrase(e.target.value)}/></label><button className="button primary" disabled={phrase!=='ATLAS'||busy} onClick={()=>void run(async()=>{await clearState();open('');setMessage('Kişisel veriler silindi.');})}>Kişisel Verileri Sil</button></div>}
    {message&&<p role="alert">{message}</p>}
  </Dialog>}</main>;
}
