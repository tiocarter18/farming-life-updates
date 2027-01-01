import {BUILD_LIMIT,allRoads,staticObstacles,defaultTownHomes,footprint,overlaps} from './layout.js';
export const MAX_ROADS=120;
export const ROAD_TYPES={
 dirt:{name:'Estrada de terra',icon:'🟫',width:5,rate:35},
 concrete:{name:'Estrada de concreto',icon:'⬜',width:6,rate:70}
};
export function roadCandidate(type='dirt',length=16,axis='z',x=0,z=0){const spec=ROAD_TYPES[type];if(!spec)throw Error('Tipo de estrada inválido');length=Math.max(8,Math.min(64,Math.round(length/4)*4));return {type,axis:axis==='x'?'x':'z',length,x,z,w:axis==='x'?length:spec.width,d:axis==='x'?spec.width:length};}
export const roadCost=r=>Math.round(r.length*ROAD_TYPES[r.type].rate);
export function normalizeRoads(s){s.roads=Array.isArray(s.roads)?s.roads.filter(r=>r&&Object.hasOwn(ROAD_TYPES,r.type)&&typeof r.id==='string'&&Number.isFinite(r.x)&&Number.isFinite(r.z)&&Number.isFinite(r.length)).slice(0,MAX_ROADS).map(r=>({...roadCandidate(r.type,r.length,r.axis,Math.max(-BUILD_LIMIT,Math.min(BUILD_LIMIT,r.x)),Math.max(-BUILD_LIMIT,Math.min(BUILD_LIMIT,r.z))),id:r.id})):[];return s;}
function contained(a,b){return Math.abs(a.x-b.x)+a.w/2<=b.w/2+.06&&Math.abs(a.z-b.z)+a.d/2<=b.d/2+.06;}
export function validRoad(s,r,trees=[],ignoreId=null){
 const limit=r.base?205:BUILD_LIMIT;
 if(!ROAD_TYPES[r.type]||(!ignoreId&&s.roads.length>=MAX_ROADS)||Math.abs(r.x)+r.w/2>limit||Math.abs(r.z)+r.d/2+(r.town?2.5:0)>limit)return false;
 const obstacles=[...staticObstacles,...(s.townHomes||defaultTownHomes()),...s.plots.map(p=>footprint(p,'plot')),...s.buildings.map(b=>footprint(b,'building')),...trees];
 const bounds=a=>a.town?{...a,d:a.d+5}:a;
 const old=ignoreId?allRoads(s).find(a=>a.id===ignoreId):null;
 const intersection=(a,b)=>Math.max(0,Math.min(a.x+a.w/2,b.x+b.w/2)-Math.max(a.x-a.w/2,b.x-b.w/2))*Math.max(0,Math.min(a.z+a.d/2,b.z+b.d/2)-Math.max(a.z-a.d/2,b.z-b.d/2));
 // Some original map roads already touch stationary facilities. A relocation
 // may retain or reduce that pre-existing overlap, never enlarge it.
 if(obstacles.some(o=>overlaps(bounds(r),o)&&!(old?.base&&staticObstacles.includes(o)&&intersection(bounds(r),o)<=intersection(bounds(old),o)+.001)))return false;
 // Intersections and extensions are allowed. Identical or wholly overlapping
 // purchased segments cannot be bought twice; concrete can upgrade a dirt route.
 if(allRoads(s).some(o=>o.id!==ignoreId&&o.type===r.type&&contained(r,o)))return false;
 return true;
}
export function purchaseRoad(s,r,trees=[]){if(!validRoad(s,r,trees)||s.cash<roadCost(r))return null;const entry={...r,id:'road-'+Date.now()+'-'+Math.random().toString(36).slice(2,8)};s.cash-=roadCost(r);s.roads.push(entry);return entry;}
