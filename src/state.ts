import { useLiveQuery } from 'dexie-react-hooks';
import type { Catalog, Item, Ref } from './catalog';
import { countryOf, keyOf } from './catalog';
import { initial, readState, type State } from './store';

export function useStateData() { return useLiveQuery(readState,[],initial); }
export function visited(state:State) {
  return new Set([...state.visits.map(v=>keyOf(v.ref)),...Object.keys(state.statuses).filter(key=>state.statuses[key]==='Ziyaret ettim')]);
}
export function stats(state:State,catalog:Catalog) {
  const items=[...visited(state)].map(k=>catalog.byRef.get(k)).filter((i):i is Item=>!!i);
  const countries=new Set(items.map(countryOf));
  const digital=new Set(Object.entries(state.statuses).filter(([k,v])=>k.startsWith('country:')&&v==='Dijital olarak keşfettim').map(([k])=>k.slice(8)).filter(k=>catalog.byRef.has('country:'+k)));
  return {countries,digital,cities:items.filter(i=>i.kind==='city').length,places:items.filter(i=>i.kind==='place').length,planned:Object.values(state.statuses).filter(v=>v==='Planladım').length,completed:state.journeys.filter(j=>j.status==='Tamamlandı').length};
}
export function visitedRef(state:State,catalog:Catalog,ref:Ref) {
  return ref.kind==='country'?stats(state,catalog).countries.has(ref.id):visited(state).has(keyOf(ref));
}
