export default function Flag({code,className,hidden=false}:{code:string;className?:string;hidden?:boolean}){
  if(!/^[A-Z]{2}$/.test(code))return null;
  return <img className={className??'country-flag'} src={'/flags/'+code.toLowerCase()+'.svg'} alt={hidden?'':'Ülke bayrağı'} aria-hidden={hidden||undefined} width="36" height="27"/>;
}
