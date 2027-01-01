import * as THREE from 'three';
import {MAP_SIZE} from './layout.js';
// Two batched rain layers: a continuous world-space shower and extra close-up
// droplets. All particles share GPU buffers rather than creating individual meshes.
export function createWeatherFX(scene){
 const worldCount=3400,nearCount=1350,n=worldCount+nearCount,arr=new Float32Array(n*6),colors=new Float32Array(n*6),drops=[];
 const rand=(a,b)=>a+Math.random()*(b-a);
 for(let i=0;i<n;i++){drops.push({x:rand(-.5,.5),z:rand(-.5,.5),y:rand(0,45),speed:rand(17,28),len:rand(.65,1.8)});const k=i*6;colors.set([.35,.46,.51,.75,.86,.95],k);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(arr,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('color',new THREE.BufferAttribute(colors,3));
 const rain=new THREE.LineSegments(g,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.56,depthWrite:false,blending:THREE.NormalBlending}));rain.frustumCulled=false;rain.visible=false;scene.add(rain);
 const splashCount=500,splashPos=new Float32Array(splashCount*3),splashAlpha=new Float32Array(splashCount),splashSizes=new Float32Array(splashCount);
 const splashes=Array.from({length:splashCount},()=>({x:rand(-.5,.5),z:rand(-.5,.5),age:Math.random()}));
 const splashGeo=new THREE.BufferGeometry();splashGeo.setAttribute('position',new THREE.BufferAttribute(splashPos,3).setUsage(THREE.DynamicDrawUsage));splashGeo.setAttribute('fade',new THREE.BufferAttribute(splashAlpha,1).setUsage(THREE.DynamicDrawUsage));splashGeo.setAttribute('radius',new THREE.BufferAttribute(splashSizes,1).setUsage(THREE.DynamicDrawUsage));
 const splashMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{pointScale:{value:3}},vertexShader:'attribute float fade; attribute float radius; varying float vFade; uniform float pointScale; void main(){vFade=fade;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);gl_PointSize=clamp(radius*pointScale,1.0,8.0);}',fragmentShader:'varying float vFade; void main(){float d=length(gl_PointCoord-.5)*2.;float ring=1.-smoothstep(.12,.36,abs(d-.62));gl_FragColor=vec4(.76,.88,.96,ring*vFade*.65);}'});
 const splash=new THREE.Points(splashGeo,splashMat);splash.frustumCulled=false;splash.visible=false;scene.add(splash);
 const cap=12*80,spr=new Float32Array(cap*3),sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(spr,3).setUsage(THREE.DynamicDrawUsage));const sprinkler=new THREE.Points(sg,new THREE.PointsMaterial({color:'#95d8ef',size:.13,transparent:true,opacity:.76,depthWrite:false}));sprinkler.frustumCulled=false;scene.add(sprinkler);
 const wrap=v=>v-Math.floor(v+.5);
 return {tick(state,target,now,dt,zoom=1,quality='high'){
  const density=({low:.30,medium:.55,high:.80,ultra:1})[quality]??.8,worldN=Math.floor(worldCount*density),nearN=Math.floor(nearCount*density),drawN=worldN+nearN,splashN=Math.floor(splashCount*density);rain.visible=state.weather.rain;splash.visible=state.weather.rain&&quality!=='low';
  if(rain.visible){const range=Math.min(MAP_SIZE,105/Math.max(.18,zoom));const wind=.95+Math.sin(now*.0007)*.45;for(let i=0;i<drawN;i++){const near=i>=worldN,d=drops[near?worldCount+i-worldN:i],span=near?range:MAP_SIZE;d.y-=dt*d.speed;d.x=wrap(d.x+dt*wind/span);d.z=wrap(d.z-dt*.6/span);if(d.y<0){d.y+=45;d.x=rand(-.5,.5);d.z=rand(-.5,.5);}const k=i*6,x=(near?target.x:0)+d.x*span,z=(near?target.z:0)+d.z*span;arr[k]=x;arr[k+1]=d.y;arr[k+2]=z;arr[k+3]=x-wind*d.len/d.speed;arr[k+4]=d.y+d.len;arr[k+5]=z+.6*d.len/d.speed;}
   g.setDrawRange(0,drawN*2);g.attributes.position.needsUpdate=true;rain.material.opacity=.48+Math.min(zoom,2)*.065;
   for(let i=0;i<(quality==='low'?0:splashN);i++){const p=splashes[i];p.age+=dt*2.6;if(p.age>1){p.age=0;p.x=rand(-.5,.5);p.z=rand(-.5,.5);}const x=target.x+p.x*range,z=target.z+p.z*range,k=i*3;splashPos[k]=x;splashPos[k+1]=.095;splashPos[k+2]=z;splashAlpha[i]=(Math.abs(x)>MAP_SIZE/2||Math.abs(z)>MAP_SIZE/2)?0:(1-p.age)*.8;splashSizes[i]=.45+p.age*.8;}
   splashGeo.setDrawRange(0,quality==='low'?0:splashN);splashMat.uniforms.pointScale.value=Math.min(7,2+zoom*2);for(const name of ['position','fade','radius'])splashGeo.attributes[name].needsUpdate=true;
  }
  let count=0;for(const p of state.plots)if(p.irrigationUntil>Date.now()){for(let i=0;i<80;i++){const a=i*2.4+now*.003,f=(i*.618+now*.0008)%1,rad=Math.min(p.w,p.d)*.44*f;let k=count++*3;spr[k]=p.x+Math.cos(a)*rad;spr[k+1]=.20+Math.sin(f*Math.PI)*2.4;spr[k+2]=p.z+Math.sin(a)*rad;}}
  sprinkler.visible=count>0;sg.setDrawRange(0,count);if(count)sg.attributes.position.needsUpdate=true;
 }};
}
