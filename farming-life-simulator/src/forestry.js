import {capacity} from './farm-systems.js';
import {footprint,mapObstacles,overlaps} from './layout.js';
export const TIMBER_BASE_PRICE=55;
export function timberPrice(state){return Math.round(TIMBER_BASE_PRICE*(state.buildings?.some(b=>b.kind==='sawmill')?1.2:1));}
export function normalizeForestry(s){s.cutTrees=Array.isArray(s.cutTrees)?[...new Set(s.cutTrees.filter(id=>typeof id==='string'&&/^tree-\d+$/.test(id)))].slice(0,600):[];s.treePositions=Object.fromEntries(Object.entries(s.treePositions||{}).filter(([id,v])=>/^tree-\d+$/.test(id)&&v&&Number.isFinite(v.x)&&Number.isFinite(v.z)).slice(0,600));return s;}
function seedRng(){let s=94721;return()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;}
export function forestPlan(state){
 const r=seedRng(),trees=[];
 function add(x,z,scale,type){const id='tree-'+trees.length;trees.push({id,x,z,s:scale,w:2.1*scale,d:2.1*scale,type,name:type==='pine'?'Pinus':'Eucalipto',logs:Math.max(5,Math.round(scale*(type==='pine'?10:12)))});}
 // Central shelterbelts and several cultivated woodlots in the expanded map.
 for(let i=0;i<65;i++){const x=i<25?-72+r()*140:i<45?-52-r()*23:53+r()*22,z=i<25?-47-r()*19:-45+r()*92;add(x,z,.75+r()*.78,i%4===0?'pine':'eucalyptus');}
 for(const [x,z] of [[-22,-40],[-7,-42],[-26,-31],[7,-39],[35,-20],[36,-5],[-51,8],[-34,-24],[4,38],[-24,37],[30,40]])add(x,z,.75+r()*.55,'eucalyptus');
 for(const [cx,cz,type] of [[-125,112,'pine'],[128,115,'eucalyptus'],[-122,-118,'eucalyptus'],[115,-60,'pine']]){
  for(let a=0;a<6;a++)for(let b=0;b<5;b++)add(cx+(a-2.5)*6.3+(r()-.5)*1.8,cz+(b-2)*6.7+(r()-.5)*1.6,.82+r()*.68,type);
 }
 for(let i=0;i<35;i++){const sign=i%2?1:-1,x=sign*(144+r()*9),z=-145+r()*290;add(x,z,.75+r()*.65,i%3===0?'pine':'eucalyptus');}
 for(const t of trees){const pos=state?.treePositions?.[t.id];if(pos){t.x=pos.x;t.z=pos.z;}}
 return trees;
}
export function treeOccupied(state,tree){const r={x:tree.x,z:tree.z,w:tree.w+1,d:tree.d+1};return [...mapObstacles(state),...state.plots.map(p=>footprint(p,'plot')),...state.buildings.map(b=>footprint(b,'building'))].some(o=>overlaps(r,o));}
export function cutTree(state,tree){
 if(!tree||state.cutTrees.includes(tree.id)||treeOccupied(state,tree))return {ok:false,reason:'Árvore indisponível.'};
 const used=Object.values(state.stock).reduce((a,b)=>a+b,0);
 if(used+tree.logs>capacity(state))return {ok:false,reason:'Armazém cheio. Venda produtos antes de cortar.'};
 state.cutTrees.push(tree.id);state.stock.timber=(state.stock.timber||0)+tree.logs;return {ok:true,logs:tree.logs};
}
