import * as THREE from 'three';
const B=new THREE.BoxGeometry(1,1,1),C=new THREE.CylinderGeometry(1,1,1,20),S=new THREE.SphereGeometry(1,16,10),CO=new THREE.ConeGeometry(1,1,20);
const mats=new Map();
function mat(color,metalness=0){const key=color+':'+metalness;if(!mats.has(key))mats.set(key,new THREE.MeshStandardMaterial({color,roughness:metalness?.52:.84,metalness}));return mats.get(key);}
function mesh(p,g,m,x,y,z,w,h,d){const o=new THREE.Mesh(g,typeof m==='string'?mat(m):m);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;}
const box=(p,m,x,y,z,w,h,d)=>mesh(p,B,m,x,y,z,w,h,d),cyl=(p,m,x,y,z,w,h,d=w)=>mesh(p,C,m,x,y,z,w,h,d);
function joint(p,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g;}
const steel=mat('#8d9694',.55),dark=mat('#454b48'),wood=mat('#8c6444'),base=mat('#a09c91'),glass=mat('#517684',.25);
export function setStructureNight(n){glass.emissive.set('#ffba69');glass.emissiveIntensity=n*.95; }
function gable(g,w,d,h,peak,roof){for(const sign of [-1,1]){const r=box(g,roof,sign*w/4,h+peak/2,0,Math.hypot(w/2,peak)+.8,.22,d+1.2);r.rotation.z=-sign*Math.atan2(peak,w/2);}
 const shape=new THREE.Shape();shape.moveTo(-w/2,0);shape.lineTo(w/2,0);shape.lineTo(0,peak);shape.closePath();const geo=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false});geo.translate(0,0,-d/2);mesh(g,geo,roof,0,h,0,1,1,1);}
function walls(g,w,d,h,color){box(g,base,0,.12,0,w+.5,.24,d+.5);box(g,color,0,h/2+.24,0,w,h,d);}
function window(g,x,y,z,w=1.4,h=1.1){box(g,steel,x,y,z,w+.14,h+.14,.09);box(g,glass,x,y,z+.055,w,h,.08);box(g,steel,x,y,z+.12,.07,h,.07);}
function shutter(g,x,z,w,h){box(g,dark,x,h/2+.25,z,w,h,.15);for(let i=0;i<Math.floor(h/.23);i++)box(g,steel,x,.35+i*.23,z+.1,w-.10,.055,.065);}
export function createStructure(kind,spec){
 const {w,d,h}=spec,g=new THREE.Group();
 if(kind==='silo'){
  box(g,base,0,.18,0,w,d*.035,d);
  for(const sign of [-1,1]){const x=sign*w*.23,r=w*.206;cyl(g,steel,x,h*.43,0,r,h*.78,r);mesh(g,CO,steel,x,h*.90,0,r*1.05,h*.25,r*1.05);for(let y=.65;y<h*.81;y+=.47)cyl(g,dark,x,y,0,r*1.004,.055,r*1.004);for(let i=0;i<12;i++)box(g,steel,x-r*.45,.3+i*(h*.65/12),r+.08,.62,.052,.08);for(const a of [-.75,.75])box(g,steel,x-r*.45+a*.35,h*.43,r+.1,.06,h*.75,.06);}
  box(g,steel,0,h*.80,0,w*.52,.4,1.1);return g;
 }
 if(kind==='waterTower'){
  box(g,base,0,.14,0,w,.28,d);
  for(const a of [-1,1])for(const b of [-1,1]){box(g,dark,a*w*.29,h*.36,b*d*.29,.23,h*.72,.23);for(const sign of [-1,1]){const bar=box(g,steel,a*w*.29,h*.29,b*d*.10,.11,h*.62,.11);bar.rotation.x=sign*.38;}}
  cyl(g,mat('#6e8f98',.35),0,h*.76,0,w*.43,h*.30,d*.43);mesh(g,S,mat('#87a4ad',.35),0,h*.89,0,w*.43,h*.12,d*.43);cyl(g,steel,0,h*.58,0,.12,h*.22,.12);return g;
 }
 if(kind==='windmill'){
  cyl(g,mat('#d7d0bd'),0,h*.42,0,w*.27,h*.84,d*.27);mesh(g,CO,mat('#79563e'),0,h*.88,0,w*.38,h*.27,d*.38);box(g,wood,0,.96,d*.27+.03,1.2,1.9,.1);const blades=joint(g,0,h*.67,d*.30);cyl(blades,dark,0,0,0,.23,.2,.23).rotation.x=Math.PI/2;for(let i=0;i<4;i++){const a=i*Math.PI/2+.42,arm=joint(blades,0,0,0);arm.rotation.z=a;box(arm,wood,0,w*.33,0,.15,w*.65,.13);box(arm,mat('#bcb69b'),w*.16,w*.40,0,w*.26,w*.42,.07);for(let j=0;j<5;j++)box(arm,wood,w*.16,w*.24+j*w*.08,.06,w*.27,.055,.055);}g.userData.blades=blades;return g;
 }
 const colors={warehouse:'#b6b7ac',garage:'#9caca3',workshop:'#c6b59a',stable:'#947454',sawmill:'#b49a79'};
 const roof={warehouse:'#687b76',garage:'#455d57',workshop:'#975844',stable:'#746044',sawmill:'#776253'};
 walls(g,w,d,h,mat(colors[kind]||'#bfb5a1'));gable(g,w,d,h+.24,Math.min(2.1,w*.14),mat(roof[kind]||'#8c6b48'));
 const front=d/2+.13;
 if(kind==='warehouse'){shutter(g,0,front,w*.56,h*.72);for(const sign of [-1,1]){window(g,sign*w*.35,h*.66,front,1.15,1.0);box(g,mat('#b3a16d'),sign*w*.33,.25,front+.65,1.4,.5,1.1);}for(let j=0;j<6;j++)box(g,steel,-w/2+j*w/5,h*.62,front+.05,.06,h*.61,.06);}
 if(kind==='garage'||kind==='workshop'){for(let i=0;i<3;i++){const x=(i-1)*w*.285;shutter(g,x,front,w*.24,h*.60);window(g,x,h*.81,front,w*.18,.60);}for(const sign of [-1,1])box(g,mat('#edc889'),sign*w*.43,h*.73,front+.10,.30,.22,.12);}
 if(kind==='stable'){for(let i=0;i<3;i++){const x=(i-1)*w*.30;box(g,dark,x,h*.33,front,w*.23,h*.58,.13);box(g,wood,x,.65,front+.1,w*.23,1,.13);for(let j=0;j<4;j++)box(g,wood,x-w*.10+j*w*.067,h*.52,front+.12,.08,h*.25,.08);}box(g,wood,0,h*.85,front,w*.82,.17,.2);}
 if(kind==='sawmill'){shutter(g,-w*.18,front,w*.48,h*.62);window(g,w*.30,h*.60,front,1.65,1.15);for(let i=0;i<6;i++){const log=cyl(g,wood,w*.28+(i%3)*.55,.42+Math.floor(i/3)*.48,front+.63,.27,2.65,.27);log.rotation.x=Math.PI/2;const end=cyl(g,mat('#cfb18b'),log.position.x,log.position.y,front+1.96,.245,.04,.245);end.rotation.x=Math.PI/2;}box(g,steel,-w*.42,h+.5,-d*.25,.42,1.9,.42);}
 // side doors and cladding ribs
 for(const sign of [-1,1])for(let j=0;j<Math.ceil(d/1.8);j++)box(g,steel,sign*(w/2+.02),h*.48,-d/2+.6+j*1.8,.065,h*.82,.065);
 return g;
}
