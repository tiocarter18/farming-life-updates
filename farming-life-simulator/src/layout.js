// World layout data: coordinates and dimensions in game-world meters.
export const PLOT_BASE=Object.freeze({w:21,d:23});
export const PLOT_POS=[[-16,-11],[-16,21],[17,-12],[17,21]];
export const MAP_SIZE=420,BUILD_LIMIT=156,MAX_BUILDINGS=36;
export const BUILDING_TYPES={
 house:{name:'Casa',icon:'🏠',w:11,d:8,h:4.2,cost:4500,description:'Moradia rural com varanda.'},
 barn:{name:'Galpão',icon:'🏚️',w:15,d:10,h:5.4,cost:7000,description:'Galpão rural.'},
 warehouse:{name:'Armazém',icon:'📦',w:18,d:12,h:5.8,cost:9500,description:'Aumenta a capacidade de armazenamento em 600 unidades.'},
 silo:{name:'Silos de grãos',icon:'🌾',w:12,d:7,h:9.5,cost:8000,description:'Acrescenta 400 unidades ao armazenamento.'},
 garage:{name:'Garagem agrícola',icon:'🚜',w:18,d:10,h:5.4,cost:7800,description:'Garagem para máquinas e veículos.'},
 workshop:{name:'Oficina',icon:'🔧',w:15,d:9,h:4.8,cost:5900,description:'Oficina rural com três portas.'},
 stable:{name:'Estábulo',icon:'🐎',w:16,d:9,h:4.0,cost:6800,description:'Abrigo rural com baias.'},
 sawmill:{name:'Serraria',icon:'🪵',w:14,d:10,h:4.5,cost:9000,description:'Aumenta em 20% o preço de venda da madeira.'},
 waterTower:{name:'Torre de água',icon:'💧',w:7,d:7,h:10,cost:6200,description:'Reduz em 25% o custo de irrigação.'},
 windmill:{name:'Moinho de vento',icon:'🌬️',w:8,d:8,h:10,cost:5100,description:'Moinho rural com pás animadas.'}
};
export const defaultBuildings=()=>[{id:'house-start',kind:'house',x:-14,z:-34,w:11,d:8},{id:'barn-start',kind:'barn',x:14,z:-34,w:15,d:10}];
const defaultRect=([x,z])=>({x,z,...PLOT_BASE});
const safe=(value,fallback,min,max)=>Number.isFinite(value)?Math.max(min,Math.min(max,value)):fallback;
export function normalizeLayout(s){
  s.plots=Array.from({length:Math.max(4,Math.min(12,s.plots?.length||4))},(_,i)=>{const pos=PLOT_POS[i]||[i%2?16:-16,48+Math.floor((i-4)/2)*10],p=s.plots?.[i]||{},r=defaultRect(pos);return {...p,x:safe(p.x,r.x,-BUILD_LIMIT,BUILD_LIMIT),z:safe(p.z,r.z,-BUILD_LIMIT,BUILD_LIMIT),w:safe(p.w,r.w,8,40),d:safe(p.d,r.d,8,40)};});
  s.buildings=Array.isArray(s.buildings)?s.buildings.filter(b=>b&&BUILDING_TYPES[b.kind]&&typeof b.id==='string').slice(0,MAX_BUILDINGS).map(b=>{const spec=BUILDING_TYPES[b.kind];return {...b,x:safe(b.x,0,-BUILD_LIMIT,BUILD_LIMIT),z:safe(b.z,45,-BUILD_LIMIT,BUILD_LIMIT),w:safe(b.w,spec.w,6,24),d:safe(b.d,spec.d,5,22)};}):defaultBuildings();
  return s;
}
export function footprint(item,kind){
  if(kind!=='building')return {x:item.x,z:item.z,w:item.w,d:item.d};
  const spec=BUILDING_TYPES[item.kind],sx=item.w/spec.w,sz=item.d/spec.d;
  // Roof overhang and front porch count as occupied ground.
  const front=(item.kind==='house'?2.6:item.kind==='sawmill'?2.5:item.kind==='warehouse'?1.3:.6)*sz,back=.55*sz;
  return {x:item.x,z:item.z+(front-back)/2,w:item.w+1.2*sx,d:item.d+front+back};
}
export function overlaps(a,b){return Math.abs(a.x-b.x)<(a.w+b.w)/2-.06&&Math.abs(a.z-b.z)<(a.d+b.d)/2-.06;}
export const BASE_ROADS=[
 {x:0,z:0,w:7,d:342},{x:0,z:5,w:312,d:6},{x:-29,z:-24,w:5,d:50},{x:29,z:23,w:5,d:45},{x:0,z:-100,w:300,d:5},{x:0,z:104,w:300,d:5}
];
export const fixedObstacles=[...BASE_ROADS,
 {x:-39,z:19,w:16,d:24},{x:40,z:20,w:16,d:18},{x:40,z:9,w:7.2,d:5.1},
 {x:-41,z:-10,w:22,d:15},{x:24,z:-34,w:4.1,d:4.1},{x:28.2,z:-34,w:4.1,d:4.1},
 {x:13,z:-42,w:13,d:4},
 {x:-84,z:-33,w:15,d:18},{x:-84,z:-7,w:15,d:18},{x:84,z:15,w:18,d:24},
 {x:-84,z:-45,w:7.5,d:5.5},{x:-84,z:-19,w:7.5,d:5.5},{x:84,z:0,w:7.5,d:5.5},
 {x:118,z:-130,w:38,d:24},{x:-118,z:135,w:30,d:20},
 {x:6,z:-75,w:4,d:7},{x:7,z:76,w:9,d:9}
];
export const TOWN_ROAD={id:'base-town',type:'concrete',x:48,z:-166,w:110,d:7,axis:'x',length:110,base:true,town:true};
export const defaultBaseRoads=()=>[...BASE_ROADS.map((r,i)=>({...r,id:'base-'+i,type:'dirt',axis:r.w>r.d?'x':'z',length:Math.max(r.w,r.d),base:true})),{...TOWN_ROAD}];
export const defaultTownHomes=()=>Array.from({length:6},(_,i)=>({id:'town-'+i,x:6+i*17,z:-180,w:13,d:14}));
export function normalizeEditable(s){
 const clamp=n=>Math.max(-205,Math.min(205,n));
 for(const [key,defaults] of [['baseRoads',defaultBaseRoads()],['townHomes',defaultTownHomes()]]){
  const prior=Array.isArray(s[key])?s[key]:[];
  s[key]=defaults.map(r=>{const a=prior.find(p=>p?.id===r.id);return a&&Number.isFinite(a.x)&&Number.isFinite(a.z)?{...r,x:clamp(a.x),z:clamp(a.z)}:r;});
 }
 s.timeSpeed=[.5,1,2,5,10].includes(s.timeSpeed)?s.timeSpeed:1;
 return s;
}
export const allRoads=s=>[...(s.baseRoads||defaultBaseRoads()),...(s.roads||[])];
export const staticObstacles=fixedObstacles.filter(o=>!BASE_ROADS.includes(o));
export function mapObstacles(s,ignoreId){return [...staticObstacles,...allRoads(s).filter(r=>r.id!==ignoreId).map(r=>r.town?{...r,d:r.d+5}:r),...(s.townHomes||defaultTownHomes()).filter(r=>r.id!==ignoreId)];}
export function validPlacement(state,kind,candidate,ignoreId,extra=[]){
 const r=footprint(candidate,kind);
 const limit=kind==='town'?205:BUILD_LIMIT;
 if(Math.abs(r.x)+r.w/2>limit||Math.abs(r.z)+r.d/2>limit)return false;
 for(const o of [...mapObstacles(state,ignoreId),...extra.filter(o=>o.id!==ignoreId)])if(overlaps(r,o))return false;
 for(let i=0;i<state.plots.length;i++)if(!(kind==='plot'&&i===ignoreId)&&overlaps(r,footprint(state.plots[i],'plot')))return false;
 for(const b of state.buildings)if(!(kind==='building'&&b.id===ignoreId)&&overlaps(r,footprint(b,'building')))return false;
 return true;
}
export function resizedCandidate(state,kind,original,axis,delta,id,extra=[]){
 const min=kind==='plot'?8:axis==='w'?6:5,max=kind==='plot'?40:axis==='w'?24:22;
 const next=Math.max(min,Math.min(max,original[axis]+delta));
 if(next===original[axis])return null;
 const candidate={...original,[axis]:next};
 // Try resizing around the center; then preserve each edge in turn.
 const shift=(next-original[axis])/2,coord=axis==='w'?'x':'z';
 for(const offset of [0,shift,-shift]){
  const c={...candidate,[coord]:original[coord]+offset};
  if(validPlacement(state,kind,c,id,extra))return c;
 }
 // The original legacy layout can touch a fixed feature. Shrinking in place never expands its footprint.
 if(delta<0)return candidate;
 return null;
}
export const factor=plot=>plot.w*plot.d/(PLOT_BASE.w*PLOT_BASE.d);
export const cropCost=(crop,plot)=>Math.max(1,Math.round(crop.cost*factor(plot)));
export const cropYield=(crop,plot)=>Math.max(1,Math.round(crop.yield*factor(plot)));
