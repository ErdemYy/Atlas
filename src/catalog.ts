import { createContext, useContext } from 'react';
import photoIndex from '../public/data/photo-index.json';
export type Kind = 'country' | 'city' | 'place';
export type Ref = { kind: Kind; id: string };
export type Point = { lat: number; lon: number };
export type Entry = Point & { id: string; name: string; english: string; aliases?: string[]; image?: string; description?: string; profileKind?: 'editorial'|'gazetteer'; sources: string[]; verified: string };
export type Country = Entry & { iso3: string; numeric: string; local: string[]; capitals: string[]; region: string; regions: string[]; subregion: string; area: number; languages: string[]; languageCodes?: string[]; currencies: string[] };
export type City = Entry & { countryId: string; capital: boolean; adminArea?: string | null };
export type Place = Entry & { countryId: string; cityId?: string; category: 'Doğa' | 'Kültür' };
export type Item = (Country & { kind: 'country' }) | (City & { kind: 'city' }) | (Place & { kind: 'place' });
export type Catalog = { countries: Country[]; cities: City[]; places: Place[]; items: Item[]; byRef: Map<string,Item>; byNumeric: Map<string,Country> };
export const continents = ['Avrupa','Asya','Afrika','Kuzey Amerika','Güney Amerika','Okyanusya','Antarktika'];
const photoTitles: Record<string,string> = photoIndex;
export const hasPhoto = (key?: string | null) => !!key && Object.hasOwn(photoTitles,key);
export const photo = (key?: string | null) => hasPhoto(key) ? '/media/'+key+'.webp' : '/media/neutral.svg';
export const photoTitle = (key?: string | null) => key && hasPhoto(key) ? photoTitles[key] : '';
export const keyOf = (ref: Ref) => ref.kind+':'+ref.id;
export const linkTo = (ref: Ref) => '/'+ref.kind+'/'+encodeURIComponent(ref.id);
export const flag = (code: string) => String.fromCodePoint(...[...code].map(c => 127397+c.charCodeAt(0)));
export const normalize = (s: string) => s.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'').trim();
export function search(catalog: Catalog, input: string) {
  const query = normalize(input);
  if (!query) return [];
  return catalog.items.map(item => {
    const names = [item.name,item.english,...(item.aliases ?? []),...('capitals' in item ? [...item.capitals,...item.regions,item.subregion,...item.local] : [])].map(normalize);
    const score = names[0] === query ? 0 : names.includes(query) ? 1 : names[0].startsWith(query) ? 2 : names.some(n=>n.startsWith(query)) ? 3 : names.some(n=>n.includes(query)) ? 4 : 9;
    return {item,score};
  }).filter(r=>r.score < 9).sort((a,b)=>a.score-b.score).map(r=>r.item);
}
export function countryOf(item: Item) { return item.kind === 'country' ? item.id : item.countryId; }
export function subtitle(item: Item, catalog: Catalog) {
  return item.kind === 'country' ? item.regions.join(' & ') : catalog.byRef.get('country:'+item.countryId)?.name ?? '';
}
export const localDay = (date = new Date()) => Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
export async function loadCatalog(): Promise<Catalog> {
  async function load<T>(file: string): Promise<T> {
    const response=await fetch('/data/'+file+'.json');
    if(!response.ok) throw Error(file);
    return response.json() as Promise<T>;
  }
  const [countries,cities,places]=await Promise.all([load<Country[]>('countries'),load<City[]>('cities'),load<Place[]>('places')]);
  countries.sort((a,b)=>a.name.localeCompare(b.name,'tr'));
  const items: Item[]=[...countries.map(c=>({...c,kind:'country' as const})),...cities.map(c=>({...c,kind:'city' as const})),...places.map(p=>({...p,kind:'place' as const}))];
  return {countries,cities,places,items,byRef:new Map(items.map(i=>[keyOf(i),i])),byNumeric:new Map(countries.map(c=>[c.numeric,c]))};
}
export const CatalogContext=createContext<Catalog | null>(null);
export function useCatalog() {
  const catalog=useContext(CatalogContext);
  if(!catalog) throw Error('Coğrafi kütüphane yüklenmedi.');
  return catalog;
}
