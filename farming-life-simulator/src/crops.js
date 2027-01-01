// Agricultural catalog: values are game-balancing units, not real commodity prices.
export const crops=Object.freeze({
 corn:{name:'Milho',icon:'🌽',cost:180,seconds:45,yield:60,price:14},
 soy:{name:'Soja',icon:'🌿',cost:240,seconds:60,yield:75,price:20},
 tomato:{name:'Tomate',icon:'🍅',cost:230,seconds:55,yield:55,price:19},
 potato:{name:'Batata',icon:'🥔',cost:190,seconds:50,yield:65,price:13},
 wheat:{name:'Trigo',icon:'🌾',cost:160,seconds:40,yield:70,price:11},
 carrot:{name:'Cenoura',icon:'🥕',cost:200,seconds:48,yield:60,price:16},
 beet:{name:'Beterraba',icon:'🔴',cost:220,seconds:58,yield:55,price:18}
});
export const emptyStock=()=>Object.fromEntries([...Object.keys(crops),'milk','eggs','piglets','rides','wool','timber'].map(k=>[k,0]));
export function migrateCrops(s){
 const stock=emptyStock();
 for(const k in stock){const v=s.stock?.[k];if(Number.isFinite(v)&&v>=0)stock[k]=v;}
 s.stock=stock;
 s.plots=s.plots.map(p=>p.crop&&Object.hasOwn(crops,p.crop)&&Number.isFinite(p.start)?p:{...p,crop:null,start:0});
 return s;
}
