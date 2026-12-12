import { readFile,readdir,writeFile } from 'node:fs/promises';
const lock=JSON.parse(await readFile('package-lock.json','utf8'));
const notices=['Atlas v'+lock.version+' — third-party dependency notices','Source code and geographic and media assets have separate license terms.'];
for(const [path,metadata] of Object.entries(lock.packages)){
  if(!path||metadata.dev||metadata.optional)continue;
  const matching=(await readdir(path)).filter(name=>/^(licen[cs]e|copying|notice)([. _-]|$)/i.test(name));
  if(!metadata.license||!matching.length)throw Error('Review missing license metadata for '+path);
  notices.push(path.replace(/^node_modules\//,'')+' '+metadata.version+' ('+metadata.license+')');
  for(const file of matching)notices.push((await readFile(path+'/'+file,'utf8')).trim());
}
await writeFile('dist/dependency-notices.txt',notices.join('\n\n')+'\n');
