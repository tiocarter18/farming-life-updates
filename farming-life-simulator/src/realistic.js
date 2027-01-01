import * as THREE from 'three';
import {CAMERA_SETTINGS} from './navigation.js';
const windClock={value:0},windStrength={value:1};
export function windMaterial(mat,strength=.08){
 if(!mat||mat.userData.wind)return;mat.userData.wind=true;const before=mat.onBeforeCompile;
 mat.onBeforeCompile=function(shader,renderer){before.call(this,shader,renderer);shader.uniforms.windClock=windClock;shader.uniforms.windStrength=windStrength;shader.vertexShader='uniform float windClock; uniform float windStrength;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vec3 wp=position;
 #ifdef USE_INSTANCING
 wp=(instanceMatrix*vec4(position,1.)).xyz;
 #endif
 transformed.x+=sin(windClock*1.7+wp.x*.27+wp.z*.19)*${strength.toFixed(3)}*windStrength; transformed.z+=cos(windClock*1.1+wp.z*.23)*${(strength*.45).toFixed(3)}*windStrength;`);};
 mat.customProgramCacheKey=()=> 'farm-wind-'+strength;mat.needsUpdate=true;
}
export function makeLeafMap(){const c=document.createElement('canvas');c.width=128;c.height=256;const ctx=c.getContext('2d');ctx.fillStyle='#a5b87c';ctx.fillRect(0,0,128,256);let seed=13;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;for(let i=0;i<2200;i++){const v=Math.round(125+rnd()*90);ctx.fillStyle='rgba('+v+','+(v+12)+','+Math.floor(v*.76)+',.12)';ctx.fillRect(rnd()*128,rnd()*256,1+rnd()*5,1+rnd()*5);}ctx.strokeStyle='#dae6ad';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(64,0);ctx.lineTo(64,256);ctx.stroke();ctx.lineWidth=.8;for(let i=12;i<250;i+=15){ctx.beginPath();ctx.moveTo(64,i);ctx.lineTo(8,i+25);ctx.moveTo(64,i);ctx.lineTo(120,i+25);ctx.stroke();}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
export function createRealistic(scene,renderer,sun,water){
 const uniforms={t:{value:0},day:{value:1},warm:{value:0},wet:{value:0},clouds:{value:.5},sunDir:{value:new THREE.Vector3(1,.5,.2)},quality:{value:2}};
 const sky=new THREE.Mesh(new THREE.SphereGeometry(850,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms,vertexShader:'varying vec3 vDirection; void main(){vDirection=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 vDirection; uniform float t,day,warm,wet,clouds,quality;uniform vec3 sunDir;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
 float fbm(vec2 p){float v=n(p)*.51;mat2 m=mat2(.80,-.60,.60,.80);p=m*p*2.02+17.1;v+=n(p)*.26;p=m*p*2.04+5.2;v+=n(p)*.13;if(quality>.5){p=m*p*2.05+11.2;v+=n(p)*.065;}if(quality>1.5){p=m*p*2.07+4.;v+=n(p)*.035;}if(quality>2.5){p=m*p*2.09+9.;v+=n(p)*.018;p=m*p*2.1;v+=n(p)*.009;}return v;}
 float cloudField(vec2 p){float broad=fbm(p*.48);vec2 warp=vec2(n(p*.39+6.),n(p*.39-8.))-.5;return fbm(p+warp*1.7)*.63+broad*.37;}
 void main(){
 vec3 d=normalize(vDirection);float h=max(d.y,0.);vec3 top=mix(vec3(.017,.027,.064),vec3(.14,.36,.67),day);vec3 horizon=mix(vec3(.08,.12,.20),vec3(.69,.82,.91),day);horizon=mix(horizon,vec3(.99,.46,.21),warm*.86);vec3 c=mix(horizon,top,pow(h,.43));float s=max(dot(d,sunDir),0.);
 c+=vec3(1.,.72,.35)*pow(s,21.)*.30*day+vec3(1.,.86,.62)*smoothstep(.99925,.9998,s)*day*1.8;
 if(d.y>.012){
  // Height-projected cloud planes with directional self-shadow and fine wisps.
  vec2 p=d.xz/(d.y+.17)*2.65+vec2(t*.012,t*.006);
  float threshold=mix(.57,.37,clouds),f=cloudField(p);float mask=smoothstep(threshold,threshold+.095,f)*smoothstep(.015,.13,d.y);
  vec2 lightDirection=normalize(sunDir.xz+vec2(.0001));float shade=0.;
  if(quality>.5){float l=cloudField(p+lightDirection*.23);shade=clamp((f-l)*4.2+.33,0.,1.);}
  if(quality>2.5){float a=cloudField(p+lightDirection*.48);shade=clamp(shade*.7+(f-a)*2.4+.13,0.,1.);}
  vec3 bright=mix(vec3(.10,.14,.24),vec3(.94,.97,1.),day),dark=mix(vec3(.055,.078,.13),vec3(.40,.52,.65),day);
  bright=mix(bright,vec3(1.,.76,.55),warm*.64);dark=mix(dark,vec3(.58,.34,.29),warm*.42);
  vec3 cc=mix(dark,bright,shade);cc+=vec3(.23,.16,.08)*pow(s,8.)*shade*day*(1.-wet);
  cc=mix(cc,mix(vec3(.11,.14,.19),vec3(.35,.41,.46),day),wet*.72);
  if(quality>1.5){vec2 highp=d.xz/(d.y+.28)*1.35+vec2(t*.021,-t*.006);float w=fbm(vec2(highp.x*.68+highp.y*.27,highp.y*3.3));float wisps=smoothstep(.52,.76,w)*smoothstep(.035,.24,d.y)*(1.-wet)*.28;c=mix(c,mix(vec3(.16,.22,.3),vec3(.87,.92,.97),day),wisps);}
  c=mix(c,cc,mask*(.83+.15*clouds));
 }
 c=mix(c,vec3(.26,.33,.40),wet*.42);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }` .replace('; #include',';\n #include')}));
 sky.frustumCulled=false;sky.renderOrder=-100;scene.add(sky);
 const ringGeo=new THREE.RingGeometry(.8,1,32),ringMat=new THREE.MeshBasicMaterial({color:'#c6e4e8',transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide});
 const rings=Array.from({length:7},(_,i)=>{const r=new THREE.Mesh(ringGeo,ringMat);r.rotation.x=-Math.PI/2;r.position.set(-41+Math.sin(i*2.4)*5,.057,-10+Math.cos(i*2.4)*3.8);scene.add(r);return r;});
 const puddleMat=new THREE.MeshPhysicalMaterial({color:'#75878a',metalness:.38,roughness:.095,clearcoat:1,clearcoatRoughness:.07,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 const pud=new THREE.InstancedMesh(new THREE.CircleGeometry(1,19),puddleMat,360);pud.frustumCulled=false;pud.receiveShadow=true;scene.add(pud);const dummy=new THREE.Object3D();let signature='',quality='high',wetness=0,lastPuddleCheck=-1000;
 function puddles(roads){const sig=JSON.stringify(roads);if(signature===sig)return;signature=sig;let i=0;for(const r of roads){const horizontal=r.w>r.d,len=Math.max(r.w,r.d),count=Math.min(24,Math.max(1,Math.floor(len/9)));for(let j=0;j<count&&i<360;j++){const a=(j+.5)*len/count-len/2,offset=Math.sin(j*2.3)*Math.min(r.w,r.d)*.23;dummy.position.set(r.x+(horizontal?a:offset),.095,r.z+(horizontal?offset:a));dummy.rotation.set(-Math.PI/2,0,j*.8);dummy.scale.set(1.05+(j%3)*.45,.45+(j%4)*.12,1);dummy.updateMatrix();pud.setMatrixAt(i++,dummy.matrix);}}pud.count=i;pud.instanceMatrix.needsUpdate=true;}
 function apply(level,scale=1){quality=CAMERA_SETTINGS[level]?level:'high';const p=CAMERA_SETTINGS[quality];renderer.setPixelRatio(Math.max(.4,Math.min(devicePixelRatio||1,p.pixel)*scale));renderer.shadowMap.autoUpdate=false;renderer.shadowMap.enabled=p.shadow>0;sun.castShadow=p.shadow>0;if(p.shadow&&sun.shadow.mapSize.x!==p.shadow){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(p.shadow,p.shadow);}renderer.shadowMap.needsUpdate=true;uniforms.quality.value=({low:0,medium:1,high:2,ultra:3})[quality];windStrength.value=quality==='low'?.35:1;}
 function tick(now,dt,cam,daylight,warm,weather,roads){const rain=weather.rain;wetness=THREE.MathUtils.clamp(wetness+dt*(rain?.42:-.032),0,1);uniforms.t.value=now/1000;uniforms.day.value=daylight;uniforms.warm.value=warm;uniforms.wet.value=wetness;uniforms.clouds.value=rain?.95:weather.kind==='cloudy'?.8:.32;uniforms.sunDir.value.copy(sun.position).sub(sun.target.position).normalize();sky.position.copy(cam.position);windClock.value=now/1000;windStrength.value=(quality==='low'?.45:1)*(rain?1.8:1);if(now-lastPuddleCheck>650){puddles(roads);lastPuddleCheck=now;}pud.visible=wetness>.025&&quality!=='low';puddleMat.opacity=wetness*.77;water.material.roughness=rain?.07:.11;water.material.metalness=.55;water.material.envMapIntensity=1.25;ringMat.opacity=(rain?.21:.07)*daylight;for(let i=0;i<rings.length;i++){const f=(now*.00024+i*.143)%1;rings[i].scale.setScalar(.15+f*1.65);rings[i].visible=quality!=='low';}}
 return {apply,tick,sky,pud};
}
