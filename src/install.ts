interface InstallEvent extends Event {
  prompt():Promise<void>;
  userChoice:Promise<{outcome:string}>;
}
let pending:InstallEvent|undefined;
const notifications=new EventTarget();
if(typeof window!=='undefined'){
  window.addEventListener('beforeinstallprompt',event=>{
    event.preventDefault();pending=event as InstallEvent;
    notifications.dispatchEvent(new Event('change'));
  });
  window.addEventListener('appinstalled',()=>{pending=undefined;notifications.dispatchEvent(new Event('change'));});
}
export const canInstall=()=>!!pending;
export function subscribeInstall(listener:()=>void){
  notifications.addEventListener('change',listener);
  return ()=>notifications.removeEventListener('change',listener);
}
export async function installAtlas(){
  const prompt=pending;
  if(!prompt)return;
  pending=undefined;
  notifications.dispatchEvent(new Event('change'));
  await prompt.prompt();
  await prompt.userChoice;
}
