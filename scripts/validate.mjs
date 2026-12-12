import assert from 'node:assert/strict';
import { readdir,readFile,stat } from 'node:fs/promises';
import { feature } from 'topojson-client';
import { geoArea,geoContains } from 'd3-geo';
const load=async n=>JSON.parse(await readFile('public/data/'+n+'.json','utf8'));
const [countries,cities,places]=await Promise.all(['countries','cities','places'].map(load));
const byCountry=new Map(countries.map(x=>[x.id,x]));
const byCity=new Map(cities.map(x=>[x.id,x]));
const mode=process.argv[2];
const equalUnique=(rows,key)=>assert.equal(new Set(rows.map(r=>r[key])).size,rows.length,key);
function coords(p){assert(Number.isFinite(p.lat)&&Math.abs(p.lat)<=90&&Number.isFinite(p.lon)&&Math.abs(p.lon)<=180,p.id);}
if(mode==='content'){
 assert.equal(countries.length,195);
 equalUnique(countries,'id');equalUnique(countries,'numeric');equalUnique(countries,'iso3');equalUnique(cities,'id');equalUnique(places,'id');
 assert(countries.every(c=>/^[A-Z]{2}$/.test(c.id)&&/^[A-Z]{3}$/.test(c.iso3)&&/^\d{3}$/.test(c.numeric)));
 for(const row of [...countries,...cities,...places]){
  coords(row);assert(row.name&&row.english&&row.verified&&row.sources.length&&row.sources.every(s=>new URL(s).protocol==='https:'),row.id);
  if(row.countryId)assert(byCountry.has(row.countryId),row.id);
  if(row.cityId)assert.equal(byCity.get(row.cityId)?.countryId,row.countryId,row.id);
 }
 const profiles=[...countries,...cities];
 assert(profiles.every(row=>row.description?.length>=55&&['editorial','gazetteer'].includes(row.profileKind)),'Every country and city needs a readable profile.');
 assert.equal(new Set(profiles.map(row=>row.description)).size,profiles.length,'Duplicate discovery profile.');
 assert(countries.every(row=>row.profileKind==='editorial'),'Every country needs a dedicated editorial profile.');
 console.log(countries.length,'countries,',cities.length,'cities,',places.length,'places; relationships, identities and sources checked.');
}else if(mode==='geo'){
 const topo=await load('world');
 assert.equal(topo.type,'Topology');
 assert(topo.arcs.length>500);
 const world=feature(topo,topo.objects.countries).features;
 const detail=await load('world-detail');
 const shapeDetail=feature(detail,detail.objects.countries).features;
 assert.equal(detail.metadata.scale,10000000);
 assert(countries.every(country=>shapeDetail.some(f=>f.id===country.numeric)),'Detailed map country coverage.');
 assert(countries.every(country=>world.some(f=>f.id===country.numeric)),'Default map country coverage.');
 const walk=(x,id)=>{
   if(typeof x[0]==='number'){assert(Number.isFinite(x[0])&&Number.isFinite(x[1])&&Math.abs(x[0])<=180.001&&Math.abs(x[1])<=90.001,id);return;}
   assert(Array.isArray(x)&&x.length,id);for(const y of x)walk(y,id);
 };
 for(const f of world){walk(f.geometry.coordinates,f.id);assert(geoArea(f)>0&&geoArea(f)<2*Math.PI,f.id);}
 for(const f of shapeDetail){walk(f.geometry.coordinates,f.id);assert(geoArea(f)>0&&geoArea(f)<2*Math.PI,f.id);}
 for(const kind of ['international','administrative','disputed','claim']){
  const lines=feature(detail,detail.objects[kind]).features;
  assert(lines.length>0,kind);
  for(const line of lines)walk(line.geometry.coordinates,kind);
 }
 for(const [name,code] of [['İstanbul','TR'],['Londra','GB'],['Tokyo','JP'],['New York','US'],['Sydney','AU'],['Cape Town','ZA'],['Rio de Janeiro','BR']]){
  const city=cities.find(c=>c.name===name&&c.countryId===code);assert(city,name);
  const geometry=world.find(f=>String(f.id).padStart(3,'0')===byCountry.get(code).numeric);
  assert(geometry,name);
  const tolerance=['New York','Rio de Janeiro'].includes(name)?.12:0;
  assert([-tolerance,0,tolerance].some(dy=>[-tolerance,0,tolerance].some(dx=>geoContains(geometry,[city.lon+dx,city.lat+dy]))),name);
 }
 console.log(world.length,'polygon features; coordinate limits, spherical area and 7 city-in-country checks passed.');
}else if(mode==='assets'){
 const manifest=JSON.parse(await readFile('public/manifest.webmanifest','utf8'));
 assert.deepEqual(manifest.icons.map(icon=>[icon.sizes,icon.purpose]).sort(),[['192x192','any'],['192x192','maskable'],['512x512','any'],['512x512','maskable']]);
 assert(manifest.icons.every(icon=>icon.type==='image/png'&&icon.src.endsWith('.png')));
 for(const icon of [...manifest.icons,{src:'/apple-touch-icon-180.png',sizes:'180x180'},{src:'/apple-touch-icon.png',sizes:'180x180'}]){
  const data=await readFile('public'+icon.src);
  assert.equal(data.readUInt32BE(16),Number(icon.sizes.split('x')[0]));
  assert.equal(data.readUInt32BE(20),Number(icon.sizes.split('x')[1]));assert.equal(data[24],8);assert.equal(data[25],2);
 }
 const apple=await readFile('public/apple-touch-icon-180.png');
 assert.deepEqual(apple,await readFile('public/apple-touch-icon.png'));
 assert(!apple.includes(Buffer.from('tRNS')));
 const photoIndex=await load('photo-index');
 const credits=await readFile('public/media/credits.html','utf8');
 assert(Object.keys(photoIndex).every(id=>credits.includes('id="'+id+'"')));
 const verified=new Set((await readdir('public/media')).filter(f=>f.endsWith('.webp')).map(f=>f.slice(0,-5)));
 for(const row of [...countries,...cities,...places])if(row.image)assert(verified.has(row.image),row.image);
 for(const id of Object.keys(photoIndex))assert(verified.has(id),id);
 for(const file of await readdir('public/media'))assert((await stat('public/media/'+file)).size<25*1024*1024);
 console.log('Manifest, opaque PNG dimensions, catalog media and individual asset bounds passed.');
}else throw Error('Unknown validation target');
