// Accelerated in-game calendar, following Southern Hemisphere seasons and the
// seasonal wet/dry pattern of a tropical farm in Rondônia, not live forecasts.
const names=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
const temp=[27,27,27,26,25,24,24,26,28,28,27,27];
const rainfall=[.68,.67,.66,.56,.35,.18,.10,.12,.26,.48,.58,.66];
export function calendarFor(day){
 const d=new Date(Date.UTC(2027,0,Math.max(1,Math.floor(day)||1))),month=d.getUTCMonth(),date=d.getUTCDate();
 const season=month===11||month<2?'Verão':month<5?'Outono':month<8?'Inverno':'Primavera';
 return {month,monthName:names[month],date,year:d.getUTCFullYear()-2026,season,rainProbability:rainfall[month],baseTemperature:temp[month],dry:month>=4&&month<=8};
}
export function weatherRoll(month,random=Math.random){const p=rainfall[month]??.45,r=random();return r<p?'rain':r<p+.19?'cloudy':'clear';}
export function weatherDuration(kind,month,random=Math.random){const wet=(rainfall[month]??.45)>.40;return kind==='rain'?(wet?25:14)+random()*(wet?30:14):kind==='cloudy'?28+random()*35:(wet?40:70)+random()*(wet?45:50);}
export function gameTemperature(day,minutes,weather){const c=calendarFor(day),hour=minutes/60,diurnal=Math.sin((hour-8)*Math.PI/12)*5;return Math.round(c.baseTemperature+diurnal-(weather==='rain'?3:weather==='cloudy'?1:0));}
export const weatherLabel=kind=>kind==='rain'?'🌧️ Chuva':kind==='cloudy'?'☁️ Nublado':'☀️ Tempo firme';
