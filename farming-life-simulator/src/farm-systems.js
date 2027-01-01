import {calendarFor,weatherRoll,weatherDuration} from './calendar.js';
// Economy, weather and expansion rules are serializable and independent of the renderer.
export const MAX_PLOTS=12, PLOT_PRICE=6500, HIRE_COST=350, DAILY_WAGE=65, MAX_EMPLOYEES=24;
export const vehicleCatalog={
 trucks:{name:'Caminhão graneleiro',icon:'🚚',price:18000,max:2,description:'Transporta vendas e acrescenta 250 unidades à capacidade de carga.'},
 combines:{name:'Colheitadeira',icon:'🌾',price:26000,max:1,description:'Realiza a colheita e recupera 10% a mais dos grãos (milho, soja e trigo).'},
 planters:{name:'Plantadeira',icon:'🚜',price:8000,max:1,description:'Implemento do trator: novas culturas levam 15% menos tempo para amadurecer.'}
};
export const animalCatalog={
 pigs:{type:'pig',name:'Porcos',icon:'🐖',price:850,max:8,product:'piglets',productName:'Leitões',productIcon:'🐷',unit:'unidades',marketPrice:70,perPeriod:1,center:[-84,-33],size:[15,18]},
 horses:{type:'horse',name:'Cavalos',icon:'🐎',price:3200,max:4,product:'rides',productName:'Passeios e serviços',productIcon:'🐎',unit:'serviços',marketPrice:55,perPeriod:1,center:[84,15],size:[18,24]},
 sheep:{type:'sheep',name:'Ovelhas',icon:'🐑',price:700,max:8,product:'wool',productName:'Lã',productIcon:'🧶',unit:'kg',marketPrice:22,perPeriod:2,center:[-84,-7],size:[15,18]}
};
const integer=(value,fallback,min,max)=>Number.isFinite(value)?Math.min(max,Math.max(min,Math.floor(value))):fallback;
export function migrateSystems(s){
 s.employees=integer(s.employees,4,0,MAX_EMPLOYEES);s.payrollDue=integer(s.payrollDue,0,0,1e8);s.payrollDay=integer(s.payrollDay,s.day,1,1e8);
 for(const [k,v] of Object.entries(vehicleCatalog))s[k]=integer(s[k],0,0,v.max);
 for(const [k,v] of Object.entries(animalCatalog))s[k]=integer(s[k],0,0,v.max);
 const w=s.weather||{};const c=calendarFor(s.day),kind=['rain','cloudy','clear'].includes(w.kind)?w.kind:w.rain?'rain':'clear';s.weather={kind,rain:kind==='rain',month:c.month,remaining:Number.isFinite(w.remaining)?Math.max(0,Math.min(140,w.remaining)):55};
 s.plots.forEach(p=>{p.moisture=Number.isFinite(p.moisture)?Math.max(0,Math.min(100,p.moisture)):55;p.irrigationUntil=Number.isFinite(p.irrigationUntil)?p.irrigationUntil:0;if(!Number.isFinite(p.duration)||p.duration<=0)p.duration=0;});
 return s;
}
export const capacity=s=>2000+(s.trucks||0)*250+(s.buildings||[]).reduce((n,b)=>n+(b.kind==='warehouse'?600:b.kind==='silo'?400:0),0);
export function staffForPlot(s,i){if(s.payrollDue||!s.plots.length)return 0;const base=Math.floor(s.employees/s.plots.length),extra=i<s.employees%s.plots.length?1:0;return Math.min(2,base+extra);}
export function durationFor(s,i,crop){return crop.seconds*(s.planters ? .85 : 1)*(staffForPlot(s,i)>0 ? .85 : 1);}
export function growth(p,crop,now=Date.now()){return !p.crop||!crop?0:Math.min(1,Math.max(0,(now-p.start)/((p.duration||crop.seconds)*1000)));}
export function harvestAmount(s,p,base){return s.combines&&['corn','soy','wheat'].includes(p.crop)?Math.ceil(base*1.1):base;}
export function hire(s){if(s.employees>=Math.min(MAX_EMPLOYEES,s.plots.length*2)||s.cash<HIRE_COST)return false;s.cash-=HIRE_COST;s.employees++;return true;}
export function dismiss(s){if(!s.employees)return false;s.employees--;return true;}
export function settlePayroll(s){if(!s.payrollDue||s.cash<s.payrollDue)return false;s.cash-=s.payrollDue;s.payrollDue=0;return true;}
export function payroll(s){if(s.day<=s.payrollDay)return 0;const due=(s.day-s.payrollDay)*s.employees*DAILY_WAGE;s.payrollDue+=due;s.payrollDay=s.day;settlePayroll(s);return due;}
export const irrigationCost=(p,s)=>Math.max(15,Math.round(p.w*p.d*.085*(s?.buildings?.some(b=>b.kind==='waterTower') ? .75 : 1)));
export function irrigate(s,i,crop,now=Date.now()){const p=s.plots[i],price=irrigationCost(p,s);if(p.moisture>=90||s.cash<price)return false;s.cash-=price;p.moisture=Math.min(100,p.moisture+48);p.irrigationUntil=now+14000;if(p.crop&&crop&&growth(p,crop,now)<1)p.start-=Math.min((p.duration||crop.seconds)*1000*.12, Math.max(0,(p.duration||crop.seconds)*1000-(now-p.start)));return true;}
export function updateClimate(s,dt,crops,random=Math.random,now=Date.now()){
 const w=s.weather,c=calendarFor(s.day);w.remaining-=dt;let changed=false;
 if(w.remaining<=0||w.month!==c.month){const old=w.kind;w.month=c.month;w.kind=weatherRoll(c.month,random);w.rain=w.kind==='rain';w.remaining=weatherDuration(w.kind,c.month,random);changed=old!==w.kind;}
 for(const p of s.plots){const wet=w.rain||p.irrigationUntil>now;p.moisture=Math.max(0,Math.min(100,p.moisture+dt*(wet?2.3:c.dry?-.48:-.26)));
 if(w.rain&&p.crop&&growth(p,crops[p.crop],now)<1)p.start-=dt*300;}
 return changed;
}
export function production(s,period){
 let space=Math.max(0,capacity(s)-Object.values(s.stock).reduce((a,b)=>a+b,0)),parts=[];
 for(const [product,n,label] of [['milk',s.cows*period*2,'L de leite'],['eggs',s.chickens*period,'ovos'],...Object.entries(animalCatalog).map(([k,a])=>[a.product,s[k]*period*a.perPeriod,a.productName.toLowerCase()])]){
 const amount=Math.min(space,n);if(amount>0){s.stock[product]=(s.stock[product]||0)+amount;space-=amount;parts.push('+'+amount+' '+label);}
 }
 return parts;
}
