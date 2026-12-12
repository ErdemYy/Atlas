import { describe,expect,it } from 'vitest';
import { coordinates,distance,xyz } from '../src/geo';
import { normalize,search,type Catalog } from '../src/catalog';
import { stats } from '../src/state';
import { initial } from '../src/store';
import { curated } from '../src/itineraries';
import { questions } from '../src/Quiz';
import countries from '../public/data/countries.json';
import cities from '../public/data/cities.json';
import places from '../public/data/places.json';
const items=[...countries.map(x=>({...x,kind:'country'})),...cities.map(x=>({...x,kind:'city'})),...places.map(x=>({...x,kind:'place'}))] as Catalog['items'];
const catalog={countries,cities,places,items,byRef:new Map(items.map(i=>[i.kind+':'+i.id,i])),byNumeric:new Map(countries.map(c=>[c.numeric,c]))} as Catalog;
describe('geography',()=>{
 it('round-trips known cities and the antimeridian',()=>{
   for(const point of [...cities.slice(0,20),{lat:89.99,lon:179.999},{lat:-89.99,lon:-179.999}]){
     const result=coordinates(...xyz(point));expect(result.lat).toBeCloseTo(point.lat,8);expect(result.lon).toBeCloseTo(point.lon,8);
   }
 });
 it('takes the short great-circle path across the date line',()=>{expect(distance({lat:0,lon:179},{lat:0,lon:-179})).toBeCloseTo(222.39,1);});
 it('matches dotted, dotless and English names',()=>{expect(normalize('İstanbul')).toBe(normalize('Istanbul'));expect(search(catalog,'Turkey')[0].id).toBe('TR');expect(search(catalog,'Japan')[0].id).toBe('JP');});
 it('keeps direct and derived visits separate from reading',()=>{
   const s=structuredClone(initial);s.statuses={'country:JP':'Dijital olarak keşfettim','city:g745044':'Ziyaret ettim','country:TR':'Ziyaret ettim'};
   expect([...stats(s,catalog).countries]).toEqual(['TR']);expect([...stats(s,catalog).digital]).toEqual(['JP']);
   delete s.statuses['country:TR'];expect(stats(s,catalog).countries.has('TR')).toBe(true);
 });
 it('resolves every curated stop and produces unique answer options',()=>{
   const routes=curated(catalog);expect(routes.length).toBeGreaterThanOrEqual(20);
   expect(routes.every(r=>r.stops.every(s=>catalog.byRef.has(s.kind+':'+s.id)))).toBe(true);
   const quiz=questions(catalog);expect(quiz.length).toBeGreaterThanOrEqual(300);
   expect(new Set(quiz.map(q=>q.id)).size).toBe(quiz.length);
   expect(quiz.every(q=>new Set(q.options).size===4&&q.options.filter(o=>o===q.correct).length===1)).toBe(true);
   console.info('Atlas content:',routes.length,'routes and',quiz.length,'quiz questions');
 });
});
