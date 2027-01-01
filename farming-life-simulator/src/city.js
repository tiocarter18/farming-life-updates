import * as THREE from 'three';
import {createWorker} from './workers.js';
import {allRoads} from './layout.js';
export function createCityLife(scene){
 const town=new THREE.Group();scene.add(town);
 const mat=(color,opts={})=>new THREE.MeshStandardMaterial({color,roughness:.85,...opts});
 const concrete=mat('#a4a49b'),curb=mat('#d0c7b4'),metal=mat('#343e3f'),roof=mat('#934f39'),door=mat('#5d4739'),windows=mat('#68818a',{emissive:'#ffc179',emissiveIntensity:0}),lampMat=mat('#e4d9ba',{emissive:'#ffd49a',emissiveIntensity:0});
 const cube=new THREE.BoxGeometry(1,1,1);
 function box(g,m,x,y,z,w,h,d){const o=new THREE.Mesh(cube,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
 const homes=new Map(),street=new THREE.Group();town.add(street);
 for(const z of [-5,5])box(street,curb,0,.035,z,110,.12,2.1);
 for(let i=0;i<6;i++){
 const id='town-'+i,g=new THREE.Group(),x=0,z=0;g.userData.townId=id;town.add(g);homes.set(id,g);const facade=mat(['#d6bf9b','#d4d0ba','#b7bca1','#d4b2a1','#e3d0a3','#bac9c1'][i]);
 box(g,curb,x,.05,z,13,.17,14);box(g,facade,x,2.1,z,11,4,9);
 const r=new THREE.Mesh(new THREE.CylinderGeometry(0,5.9,2,4,1),roof);r.rotation.y=Math.PI/4;r.scale.set(1.39,1,1.14);r.position.set(x,5.03,z);r.castShadow=true;g.add(r);
 box(g,door,x,1.3,z+4.53,1.4,2.5,.13);
 for(const dx of [-3.6,3.6]){box(g,door,x+dx,2.5,z+4.55,2,1.8,.13);box(g,windows,x+dx,2.5,z+4.64,1.7,1.5,.1);box(g,curb,x+dx,2.5,z+4.72,.08,1.5,.08);}
 if(i===2||i===4)box(g,roof,x,3.65,z+5,8,.22,1.6);
 }
 const max=240, poles=new THREE.InstancedMesh(cube,metal,max),fixtures=new THREE.InstancedMesh(cube,lampMat,max);
 const glowMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{strength:{value:0}},vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.0);}',fragmentShader:'varying vec2 vUv; uniform float strength; void main(){float f=max(0.0,1.0-length(vUv-.5)*2.0);gl_FragColor=vec4(1.0,.69,.26,f*f*strength*.42);}',side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
 const glows=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),glowMat,max);glows.renderOrder=1;
 for(const mesh of [poles,fixtures,glows]){mesh.frustumCulled=false;town.add(mesh);}
 const lights=Array.from({length:3},()=>{const l=new THREE.PointLight('#ffcf90',0,17,2);scene.add(l);return l;});
 const paths=[],lamps=[],dummy=new THREE.Object3D();
 const pedestrians=Array.from({length:12},(_,i)=>{const w=createWorker(31+i);w.hoe.visible=false;w.root.scale.setScalar(.95+(i%4)*.04);town.add(w.root);return w;});
 function route(x,z,w,d){const horizontal=w>d,len=horizontal?w:d,offset=(horizontal?d:w)*.5-.65;
 for(const side of [-1,1])paths.push({x:horizontal?x:x+side*offset,z:horizontal?z+side*offset:z,len,horizontal});
 }
 function syncRoads(state){paths.length=0;lamps.length=0;const roads=allRoads(state),townRoad=roads.find(r=>r.town);if(townRoad){street.position.set(townRoad.x,0,townRoad.z);route(townRoad.x,townRoad.z,townRoad.w,townRoad.d+5);}
 for(const r of [...roads.filter(r=>!r.base),...roads.filter(r=>r.base&&!r.town)].slice(0,20))route(r.x,r.z,r.w,r.d);
 for(const h of state.townHomes||[])homes.get(h.id)?.position.set(h.x,0,h.z);
 function addRoad(r){const horizontal=r.w>r.d,len=horizontal?r.w:r.d;for(let p=-len/2+6;p<len/2;p+=20){const x=horizontal?r.x+p:r.x+r.w/2-.5,z=horizontal?r.z-r.d/2+.5:r.z+p;if(lamps.length<max&&!lamps.some(a=>Math.hypot(a.x-x,a.z-z)<7))lamps.push({x,z});}}
 for(const r of roads)addRoad(r.town?{...r,d:r.d+3}:r);
 for(let i=0;i<lamps.length;i++){const {x,z}=lamps[i];dummy.rotation.set(0,0,0);dummy.position.set(x,2.5,z);dummy.scale.set(.15,5,.15);dummy.updateMatrix();poles.setMatrixAt(i,dummy.matrix);dummy.position.set(x,5.1,z);dummy.scale.set(.8,.21,.45);dummy.updateMatrix();fixtures.setMatrixAt(i,dummy.matrix);dummy.position.set(x,.115,z);dummy.rotation.set(-Math.PI/2,0,0);dummy.scale.set(13,13,1);dummy.updateMatrix();glows.setMatrixAt(i,dummy.matrix);}
 for(const o of [poles,fixtures,glows]){o.count=lamps.length;o.instanceMatrix.needsUpdate=true;}
 }
 let nextLight=0;
 function tick(now,night,target){windows.emissiveIntensity=night*1.3;lampMat.emissiveIntensity=night*3.5;glowMat.uniforms.strength.value=night;glows.visible=night>.06;
 if(now>nextLight){nextLight=now+450;const nearest=[...lamps].sort((a,b)=>Math.hypot(a.x-target.x,a.z-target.z)-Math.hypot(b.x-target.x,b.z-target.z));lights.forEach((l,i)=>{if(nearest[i])l.position.set(nearest[i].x,4.9,nearest[i].z);});}lights.forEach(l=>{l.intensity=night*35;l.visible=night>.035;});
 pedestrians.forEach((w,i)=>{const p=paths[i%paths.length];if(!p)return;const t=(now*.001*(1.35+i%3*.15)+i*13)%(p.len*2),dir=t<p.len?1:-1,dist=(t<p.len?t:2*p.len-t)-p.len/2;w.root.position.set(p.x+(p.horizontal?dist:0),.13,p.z+(p.horizontal?0:dist));w.root.rotation.y=p.horizontal?dir*Math.PI/2:dir===1?0:Math.PI;const gait=Math.sin(now*.007+i);w.hip.position.y=.85+Math.abs(gait)*.035;w.legs.forEach((leg,j)=>leg.rotation.x=gait*(j?-.45:.45));w.arms.forEach((arm,j)=>arm.rotation.x=gait*(j?.30:-.30));w.knees.forEach(k=>k.rotation.x=.1);w.elbows.forEach(e=>e.rotation.x=-.1);w.root.visible=night<.75||i%3===0;});
 }
 return {syncRoads,tick,homes};
}
