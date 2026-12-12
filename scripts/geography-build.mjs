import assert from 'node:assert/strict';
import { readFile,writeFile } from 'node:fs/promises';
import { geoArea } from 'd3-geo';
import { feature, quantize } from 'topojson-client';
import { topology } from 'topojson-server';
import { presimplify,simplify } from 'topojson-simplify';

async function read(path) {
  const source=await readFile(path,'utf8');
  try { return JSON.parse(source); }
  catch { throw new Error('Invalid or incomplete GeoJSON: '+path); }
}
const write=async (name,data)=>writeFile('public/data/'+name+'.json',JSON.stringify(data));
const collection=features=>({type:'FeatureCollection',features});
const countries=await read('public/data/countries.json');
const byAlpha3=new Map(countries.map(country=>[country.iso3,country.numeric]));
const byNumeric=new Set(countries.map(country=>country.numeric));
const standard=await read('node_modules/world-atlas/countries-50m.json');
const detailedSource=await read('.qa/ne_10m_admin_0_countries.geojson');
const mapOverrides={SDS:'SSD',KOS:'',SAH:'',PSX:'PSE',SOL:'',SOM:'SOM',CYN:'',KAB:'',SIA:''};
function sphereWinding(geometry) {
  const polygons=geometry.type==='Polygon'?[geometry.coordinates]:geometry.coordinates;
  for(const rings of polygons){
    const outer={type:'Polygon',coordinates:[rings[0]]};
    if(geoArea(outer)>2*Math.PI)for(const ring of rings)ring.reverse();
  }
  return geometry;
}
const detailed=detailedSource.features.map(({properties:p,geometry})=>{
  const numeric=String(p.ISO_N3).padStart(3,'0');
  const id=byAlpha3.get(mapOverrides[p.ADM0_A3]??p.ADM0_A3)??(byNumeric.has(numeric)?numeric:undefined);
  return {type:'Feature',id,properties:{name:p.ADMIN},geometry:sphereWinding(geometry)};
});
const ids=new Set(detailed.map(f=>f.id));
assert(countries.every(c=>ids.has(c.numeric)),countries.filter(c=>!ids.has(c.numeric)).map(c=>c.id).join(', '));
const base=feature(standard,standard.objects.countries).features;
const existing=new Set(base.map(f=>String(f.id)));
for(const f of detailed)if(f.id&&!existing.has(f.id))base.push(f);
await write('world',topology({countries:collection(base)},100000));

function lineKind(properties, claimsLayer) {
  const discriminator=(properties.FEATURECLA??'')+' '+(properties.TYPE??'');
  if(claimsLayer && /claim/i.test(discriminator))return 'claim';
  if(/disput|cease.fire|control|occupation|lease|demilitar|indetermin|indefinit|unrecognized|breakaway|elusive/i.test(discriminator))return 'disputed';
  if(/international/i.test(discriminator))return 'international';
  return 'administrative';
}
const grouped={international:[],administrative:[],disputed:[],claim:[]};
for(const [name,claims] of [['boundary_lines_land',false],['boundary_lines_disputed_areas',true]]){
  const source=await read('.qa/new-'+name+'.json');
  for(const item of source.features){
    if(!item.geometry||/maritime/i.test(item.properties.FEATURECLA??'')||!['LineString','MultiLineString'].includes(item.geometry.type))continue;
    grouped[lineKind(item.properties,claims)].push({type:'Feature',properties:{},geometry:item.geometry});
  }
}
const groups=Object.fromEntries(Object.entries(grouped).map(([name,fs])=>[name,collection(fs)]));
const weighted=presimplify(topology({countries:collection(detailed),...groups}));
function retainArcs(indices) {
  for(const index of indices){
    if(Array.isArray(index)){retainArcs(index);continue;}
    for(const point of weighted.arcs[index<0?~index:index])point[2]=Infinity;
  }
}
weighted.objects.countries.geometries.forEach((shape,index)=>{
  if(geoArea(detailed[index])<.000018)retainArcs(shape.arcs);
});
const result=quantize(simplify(weighted,.000085),250000);
result.metadata={source:'Natural Earth 1:10m',release:'v5.1.2',scale:10000000,policy:'de facto; separate claim lines',license:'Public Domain'};
await write('world-detail',result);
console.log(JSON.stringify({detailedCountries:ids.size-1,geometry:detailed.length,lineFeatures:Object.fromEntries(Object.entries(grouped).map(([name,fs])=>[name,fs.length]))}));
