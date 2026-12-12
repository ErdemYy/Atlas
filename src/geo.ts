import { geoContains } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import type { Feature, MultiLineString, MultiPolygon, Polygon } from 'geojson';
import type { GeometryCollection, Topology } from 'topojson-specification';
import type { Catalog, Point } from './catalog';

const rad=Math.PI/180;
export function xyz({lat,lon}: Point, radius=1): [number,number,number] {
  return [radius*Math.cos(lat*rad)*Math.cos(lon*rad),radius*Math.sin(lat*rad),-radius*Math.cos(lat*rad)*Math.sin(lon*rad)];
}
export function coordinates(x:number,y:number,z:number): Point {
  return {lat:Math.atan2(y,Math.hypot(x,z))/rad,lon:Math.atan2(-z,x)/rad};
}
export function distance(a: Point,b: Point) {
  const h=Math.sin((b.lat-a.lat)*rad/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((b.lon-a.lon)*rad/2)**2;
  return 12742.0176*Math.asin(Math.sqrt(Math.min(1,Math.max(0,h))));
}
type Land = Feature<Polygon|MultiPolygon,Record<string, unknown>>;
export const boundaryKinds = ['international', 'administrative', 'disputed', 'claim'] as const;
export type BoundaryKind = typeof boundaryKinds[number];
export type World = { countries: Land[]; borders: MultiLineString; boundaries?: Record<BoundaryKind, MultiLineString> };
type MapObjects = Record<string, GeometryCollection<Record<string, unknown>>>;
const requests = new Map<boolean, Promise<World>>();
export function getWorld(detailed = false): Promise<World> {
  const cached = requests.get(detailed);
  if (cached) return cached;
  const request = fetch(detailed ? '/data/world-detail.json' : '/data/world.json').then(async r=>{
    if(!r.ok) throw Error('Harita verisi yüklenemedi.');
    const topology=await r.json() as Topology<MapObjects>;
    const countries=feature(topology,topology.objects.countries).features.filter((f): f is Land=>f.geometry.type==='Polygon'||f.geometry.type==='MultiPolygon');
    const boundaries = detailed ? {
      international: mesh(topology, topology.objects.international),
      administrative: mesh(topology, topology.objects.administrative),
      disputed: mesh(topology, topology.objects.disputed),
      claim: mesh(topology, topology.objects.claim),
    } : undefined;
    const borders = boundaries?.international ?? mesh(topology,topology.objects.countries,(a,b)=>a!==b);
    return {countries,borders,boundaries};
  }).catch(error=>{requests.delete(detailed);throw error;});
  requests.set(detailed, request);
  return request;
}
export function findCountry(world: World,catalog: Catalog,point: Point) {
  const polygon=world.countries.find(f=>geoContains(f,[point.lon,point.lat]));
  return polygon?.id===undefined ? undefined : catalog.byNumeric.get(String(polygon.id).padStart(3,'0'));
}
