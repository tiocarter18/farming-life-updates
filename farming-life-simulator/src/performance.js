export const FPS_MODES=Object.freeze({30:'Econômico',60:'Desempenho',90:'Alta fluidez',120:'Máximo'});
export const QUALITY_ORDER=['low','medium','high','ultra'];
export function normalizePerformance(s){s.fpsTarget=[30,60,90,120].includes(s.fpsTarget)?s.fpsTarget:60;s.adaptiveFPS=s.adaptiveFPS!==false;s.showFPS=s.showFPS!==false;return s;}
// Frame pacing follows requestAnimationFrame; never manufacture extra frames.
export function createPerformanceController(config,onChange,onStats){
 let ceiling=QUALITY_ORDER.indexOf(config.graphics),tier=Math.max(0,ceiling),scale=1,fps=0,start=null,frames=0,lastRAF=null,nextDue=null,peakHz=60,fast=0,slow=0,settle=0;
 const state=()=>({quality:QUALITY_ORDER[tier],scale,fps,target:config.fpsTarget,effectiveTarget:Math.min(config.fpsTarget,peakHz)});
 function reset(){ceiling=Math.max(0,QUALITY_ORDER.indexOf(config.graphics));tier=ceiling;scale=1;fast=slow=0;start=null;frames=0;nextDue=null;settle=1;onChange(state());}
 function shouldRender(now){if(lastRAF!==null){const d=now-lastRAF;if(d>3&&d<13)peakHz=Math.max(peakHz,d<9.6?120:90);}lastRAF=now;
  const interval=1000/config.fpsTarget;if(nextDue===null){nextDue=now+interval;return true;}
  if(now+.8<nextDue)return false;nextDue=Math.max(now-interval*.35,nextDue)+interval;return true;
 }
 function rendered(now){
  if(start===null){start=now;frames=0;return;}frames++;const elapsed=now-start;if(elapsed<1800)return;
  fps=Math.round(frames*1000/elapsed);start=now;frames=0;onStats(state());
  if(!config.adaptiveFPS)return;if(settle>0){settle--;return;}
  const goal=Math.min(config.fpsTarget,peakHz);let changed=false;
  if(fps<goal*.91){fast=0;slow++;if(slow>=1){if(scale>.66){scale=Math.max(.65,Math.round((scale-.12)*100)/100);changed=true;}else if(tier>0){tier--;scale=.85;changed=true;}else if(scale>.50){scale=Math.max(.50,scale-.075);changed=true;}slow=0;}}
  else if(fps>=goal*.98){slow=0;fast++;if(fast>=4){if(scale<.99){scale=Math.min(1,Math.round((scale+.08)*100)/100);changed=true;}else if(tier<ceiling){tier++;scale=.82;changed=true;}fast=0;}}
  else{fast=slow=0;}
  if(changed){settle=1;onChange(state());}
 }
 function suspend(){start=null;frames=0;nextDue=null;lastRAF=null;fast=slow=0;}
 return {reset,shouldRender,rendered,suspend,get state(){return state();}};
}
