import * as THREE from 'three';
const B=new THREE.BoxGeometry(1,1,1),S=new THREE.SphereGeometry(1,12,8),C=new THREE.CylinderGeometry(1,1,1,12),cone=new THREE.ConeGeometry(1,1,9);
const materials=new Map();
const mat=(c,r=.83)=>{let key=c+':'+r;if(!materials.has(key))materials.set(key,new THREE.MeshStandardMaterial({color:c,roughness:r}));return materials.get(key);};
function mesh(p,g,c,x,y,z,w,h,d){const o=new THREE.Mesh(g,typeof c==='string'?mat(c):c);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;}
const box=(p,c,x,y,z,w,h,d)=>mesh(p,B,c,x,y,z,w,h,d),ell=(p,c,x,y,z,w,h,d)=>mesh(p,S,c,x,y,z,w,h,d),cyl=(p,c,x,y,z,w,h,d)=>mesh(p,C,c,x,y,z,w,h,d);
function joint(p,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g;}
export function createExtraAnimal(type,i=0){
 const root=new THREE.Group(),body=joint(root),legs=[],horse=type==='horse',pig=type==='pig',sheep=type==='sheep';
 const coat=horse?['#845438','#50362b','#a7794f'][i%3]:pig?['#d59c89','#bd8c79'][i%2]:'#dbd3bc';
 const height=horse?1.43:pig?.64:.80, length=horse?1.20:pig?.80:.78, width=horse?.44:pig?.43:.46;
 ell(body,coat,0,height,0,width,horse?.53:.40,length);
 ell(body,coat,0,height,-length*.60,width*.84,horse?.5:.34,length*.44);ell(body,coat,0,height,length*.60,width*.86,horse?.51:.34,length*.42);
 if(sheep){for(let j=0;j<11;j++){const a=j*2.4;ell(body,j%3===0?'#ebe3cf':coat,Math.sin(a)*.28,height+.10+Math.cos(a)*.20,((j%5)-2)*.265,.25,.24,.30);}}
 const neck=joint(body,0,height,-length*.64);
 if(horse){let n=ell(neck,coat,0,.36,-.27,.26,.62,.30);n.rotation.x=.48;ell(neck,'#352821',0,.47,.02,.16,.52,.13);}
 const head=joint(neck,0,horse?.77:pig?.10:.13,-(horse?.44:.42));
 ell(head,sheep?'#65574b':coat,0,0,0,horse?.22:pig?.29:.22,horse?.34:.26,horse?.39:.36);
 ell(head,pig?'#e4a69b':horse?'#6b5243':'#736359',0,-.07,-(horse?.32:.29),horse?.19:pig?.24:.18,.16,.19);
 if(pig)for(const sign of [-1,1])ell(head,'#794c4b',sign*.085,-.07,-.445,.036,.04,.021);
 for(const sign of [-1,1]){
  ell(head,'#2b251e',sign*(horse?.18:pig?.225:.17),.07,-.18,.035,.04,.035);
  const ear=mesh(head,cone,coat,sign*(horse?.14:.23),.27,.04,pig?.14:.085,horse?.34:.20,pig?.12:.075);ear.rotation.z=sign*-.35;
  for(const front of [-1,1]){
    const limb=joint(body,sign*width*.61,height-.20,front*length*.61);
    const ll=horse?1.04:pig?.38:.51;
    ell(limb,sheep?'#7a6757':coat,0,-ll*.36,0,horse?.10:.092,ll*.48,horse?.12:.095);
    ell(limb,'#4b3b32',0,-ll*.78,0,horse?.092:.085,ll*.12,.13);legs.push(limb);
  }
 }
 const tail=joint(body,0,height+.05,length*.84);if(horse){const o=ell(tail,'#493126',0,-.55,.22,.12,.66,.17);o.rotation.x=-.33;}else if(pig){const o=mesh(tail,new THREE.TorusGeometry(.11,.025,5,12),coat,0,0,.10,1,1,1);o.rotation.y=Math.PI/2;}else ell(tail,coat,0,-.12,.10,.12,.22,.12);
 return {root,body,head,legs,tail,type};
}
export function animateExtraAnimal(a,now){
 const t=now*.001+a.phase,angle=t*.055+a.phase,x=a.x+Math.sin(angle*1.4)*1.3,z=a.z+Math.cos(angle)*1.7;
 a.obj.position.set(x,0,z);a.obj.rotation.y=Math.atan2(-Math.cos(angle*1.4),Math.sin(angle));const w=a.rig,pace=Math.sin(t*4.2);
 w.legs.forEach((j,k)=>{j.rotation.x=pace*(k%2===0?1:-1)*.20;});w.body.position.y=.018*Math.abs(pace);w.head.rotation.x=.10*Math.sin(t*.8);w.tail.rotation.x=.18*Math.sin(t*2.1);w.tail.rotation.z=.14*Math.sin(t*1.8);
}
function wheel(p,x,z,r,w){const g=joint(p,x,r,z),t=cyl(g,'#242626',0,0,0,r,w,r);t.rotation.z=Math.PI/2;const h=cyl(g,'#999b93',0,0,0,r*.5,w+.04,r*.5);h.rotation.z=Math.PI/2;for(let i=0;i<10;i++){const a=i*Math.PI/5;let l=box(g,'#353935',0,Math.sin(a)*r*.92,Math.cos(a)*r*.92,w*.91,.08,.16);l.rotation.x=-a;}return g;}
const glass=mat('#718f9b',.27),metal=mat('#9a9f9d',.42);
export function createVehicle(type){
 const g=new THREE.Group(),wheels=[];
 if(type==='truck'){
  box(g,'#353c3c',0,.68,0,2.1,.32,7.8);box(g,'#e1e1d6',0,1.46,-2.75,2.1,1.62,2.10);box(g,glass,0,1.88,-3.81,1.79,.74,.04);for(const sign of [-1,1]){box(g,glass,sign*1.06,1.88,-2.84,.04,.66,1.15);box(g,'#e7d8a2',sign*.76,.97,-3.84,.35,.25,.10);}
  box(g,'#705c42',0,1.30,.72,2.25,.38,4.72);for(const sign of [-1,1]){box(g,'#8c744b',sign*1.10,1.90,.72,.15,.95,4.8);for(let n=0;n<6;n++)box(g,'#a18a60',sign*1.20,1.90,-1.5+n*.88,.12,.93,.14);}for(const z of [-1.62,3.1])box(g,'#8c744b',0,1.90,z,2.2,.95,.15);
  for(const z of [-2.8,1.7,2.85])for(const sign of [-1,1])wheels.push(wheel(g,sign*1.04,z,.58,.32));
  box(g,metal,0,.62,-3.95,2.25,.22,.15);box(g,'#b43e32',0,.77,3.95,2.0,.17,.08);
  box(g,'#283138',0,1.31,-3.827,1.52,.43,.08);
  for(let k=0;k<6;k++)box(g,metal,0,1.11+k*.074,-3.887,1.44,.025,.045);
  for(const sign of [-1,1]){box(g,'#303a40',sign*1.13,2.05,-3.34,.36,.06,.08);box(g,'#303a40',sign*1.30,2.05,-3.34,.15,.29,.12);box(g,metal,sign*1.07,1.45,-2.46,.055,.06,.22);box(g,'#313a3d',sign*.73,1.65,-3.845,.045,.41,.035).rotation.z=sign*.52;box(g,'#e9ae5c',sign*.85,.79,-3.97,.24,.09,.045);box(g,'#c83529',sign*.85,.80,3.99,.26,.14,.06);box(g,'#33393b',sign*1.11,.85,3.02,.15,.60,.045);for(let j=0;j<3;j++)box(g,metal,sign*1.12,.58+j*.13,-2.2,.13,.035,.43);}
  box(g,'#d8e0e0',0,.75,-4.03,.40,.13,.025);box(g,'#333b3b',0,2.32,-3.49,.96,.14,.78);

 }else if(type==='combine'){
  box(g,'#46514a',0,.85,.2,2.25,.5,4.7);box(g,'#bf9738',0,1.85,.65,2.5,1.53,3.5);box(g,'#d6bd68',0,2.78,.35,2.5,.30,2.7);box(g,'#534f3e',0,1.75,-1.62,2.0,1.28,1.12);box(g,glass,0,2.0,-2.19,1.83,.77,.05);box(g,'#c1a057',0,2.52,-1.64,2.17,.18,1.24);
  for(const sign of [-1,1]){box(g,glass,sign*1.02,2.04,-1.65,.05,.72,.96);wheels.push(wheel(g,sign*1.28,-.83,.83,.48),wheel(g,sign*1.04,1.65,.57,.35));}
  const header=joint(g,0,.61,-2.72);box(header,'#9a762f',0,0,0,4.55,.32,.84);for(let n=0;n<11;n++){let o=box(header,'#d5c29a',-2.05+n*.41,-.11,-.49,.065,.08,.71);o.rotation.x=.05;}const reel=joint(header,0,.48,-.2);const axle=cyl(reel,'#333a34',0,0,0,.09,4.4,.09);axle.rotation.z=Math.PI/2;for(let n=0;n<6;n++){const a=n*Math.PI/3;box(reel,'#3e463c',0,Math.sin(a)*.34,Math.cos(a)*.34,4.35,.045,.045);for(const x of [-2.15,2.15]){let r=box(reel,'#574c37',x,Math.sin(a)*.17,Math.cos(a)*.17,.045,.34,.045);r.rotation.x=a;}}g.userData.reel=reel;
  const pipe=box(g,'#c0a452',1.55,2.52,.75,2.5,.18,.18);pipe.rotation.y=-.34;
 }else{
  box(g,'#526a3b',0,.57,0,3.3,.28,1.65);box(g,'#b9a25e',0,1.05,.12,2.8,.77,1.12);box(g,'#e2ca83',0,1.47,.12,2.86,.12,1.17);box(g,'#687062',0,.43,-1.0,.22,.16,1.1);
  for(let i=0;i<6;i++){const x=-1.35+i*.54;const disc=cyl(g,'#676b66',x,.26,.48,.27,.07,.27);disc.rotation.z=Math.PI/2;}
  for(const sign of [-1,1])wheels.push(wheel(g,sign*1.45,.30,.38,.22));
 }
 g.userData.wheels=wheels;return g;
}
