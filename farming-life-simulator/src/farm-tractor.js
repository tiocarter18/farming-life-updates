import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const B=new THREE.BoxGeometry(1,1,1),R=new RoundedBoxGeometry(1,1,1,2,.065),C=new THREE.CylinderGeometry(1,1,1,28),ring=new THREE.TorusGeometry(.15,.027,6,20);
const mat=(color,extras={})=>new THREE.MeshStandardMaterial({color,roughness:.75,...extras});
const green=new THREE.MeshPhysicalMaterial({color:'#216638',roughness:.32,metalness:.24,clearcoat:.65,clearcoatRoughness:.26});
const trim=mat('#41854a',{roughness:.45,metalness:.16}),rubber=mat('#232522',{roughness:.98}),dark=mat('#21282a'),silver=mat('#8f9894',{metalness:.68,roughness:.35}),yellow=mat('#dfaf38',{metalness:.35,roughness:.43}),glass=mat('#78a4ac',{metalness:.10,roughness:.17,transparent:true,opacity:.28,depthWrite:false,side:THREE.DoubleSide}),lamp=mat('#fff2ce',{emissive:'#ead6a2',emissiveIntensity:.48}),red=mat('#9d302b'),seat=mat('#3d403c');
const dummy=new THREE.Object3D();
function part(parent,geo,m,x,y,z,w,h,d){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=!m.transparent;o.receiveShadow=true;parent.add(o);return o;}
const box=(p,m,x,y,z,w,h,d)=>part(p,B,m,x,y,z,w,h,d),round=(p,m,x,y,z,w,h,d)=>part(p,R,m,x,y,z,w,h,d),cyl=(p,m,x,y,z,r,h)=>part(p,C,m,x,y,z,r,h,r);
function joint(p,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g;}
export function createFarmTractor(parent,x,z){
 const g=joint(parent,x,0,z);
 round(g,dark,0,.76,0,1.42,.41,3.0);
 round(g,green,0,1.30,-.80,1.2,.85,1.86);round(g,trim,0,1.74,-.8,1.19,.10,1.84);
 round(g,dark,0,1.29,-1.77,1.04,.69,.13);
 for(let i=0;i<10;i++)box(g,silver,0,1.0+i*.058,-1.85,.89,.026,.048);
 for(const s of [-1,1]){
  round(g,lamp,s*.41,1.51,-1.85,.26,.16,.065);
  round(g,green,s*.88,1.56,.86,.50,.21,1.44);
  for(let j=0;j<7;j++)box(g,dark,s*.61,1.36,-1.31+j*.11,.025,.15,.035);
  box(g,silver,s*.613,1.59,-.89,.022,.055,1.28);
 }
 round(g,green,0,2.66,.65,1.53,.18,1.50);round(g,dark,0,1.30,.65,1.25,.16,1.23);
 for(const s of [-1,1]){
  for(const zz of [.03,1.27])box(g,dark,s*.65,1.98,zz,.09,1.27,.09);
  box(g,glass,s*.65,2.0,.65,.026,1.14,1.15);box(g,dark,s*.66,1.67,.65,.055,.052,1.15);box(g,silver,s*.67,1.79,.67,.04,.042,.15);
  box(g,silver,s*.81,2.29,.13,.34,.035,.035);round(g,dark,s*1.03,2.30,.13,.17,.26,.1);
  round(g,red,s*.52,1.64,1.39,.23,.11,.06);
 }
 for(const zz of [.03,1.27])box(g,glass,0,2.0,zz,1.19,1.13,.026);
 round(g,seat,0,1.58,.83,.48,.14,.41);round(g,seat,0,1.82,.99,.45,.47,.095);
 round(g,dark,0,1.67,.16,.6,.33,.23);const steer=part(g,ring,dark,0,1.94,.28,1,1,1);steer.rotation.x=.9;
 cyl(g,dark,.46,2.05,-.86,.08,1.05);cyl(g,silver,.46,2.58,-.86,.088,.07);round(g,yellow,0,2.84,.1,.13,.18,.13);
 for(let i=0;i<3;i++)round(g,silver,-.77,.76+i*.18,.75,.32,.055,.37);
 round(g,silver,0,.80,-1.99,.63,.36,.35);
 // Fine exterior details visible at walking distance.
 for(const side of [-1,1]){
  for(let j=0;j<4;j++)box(g,dark,side*.614,1.22,-1.24+j*.19,.024,.085,.11);
  box(g,silver,side*.75,1.29,.42,.05,.36,.055);box(g,dark,side*.72,2.63,.82,.08,.055,.30);
  round(g,lamp,side*.55,2.61,-.12,.20,.12,.12);box(g,red,side*.61,1.48,1.45,.13,.12,.045);
  for(let j=0;j<3;j++)box(g,dark,side*.68,.75+j*.14,.52,.12,.04,.32);
 }
 box(g,silver,0,1.92,.006,.035,.034,.60).rotation.z=.65;
 box(g,dark,.23,2.08,-.002,.026,.026,.47).rotation.z=-.53;
 box(g,dark,0,.67,1.70,1.07,.22,.20);for(const side of [-1,1]){const arm=box(g,silver,side*.38,.52,1.89,.15,.15,.68);arm.rotation.x=.18;}
 const wheels=[];
 for(const [zz,r,w] of [[.85,.75,.47],[-1.25,.49,.33]])for(const sign of [-1,1]){
  const p=joint(g,sign*(zz>0?.91:.83),r,zz);const tire=cyl(p,rubber,0,0,0,r*.96,w);tire.rotation.z=Math.PI/2;
  const hub=cyl(p,yellow,0,0,0,r*.53,w+.035);hub.rotation.z=Math.PI/2;const cap=cyl(p,silver,0,0,0,r*.17,w+.065);cap.rotation.z=Math.PI/2;
  const lugs=new THREE.InstancedMesh(R,rubber,40);let j=0;
  for(let k=0;k<20;k++){const a=k*Math.PI*2/20;for(const side of [-1,1]){dummy.position.set(side*w*.24,Math.cos(a+side*.035)*r,Math.sin(a+side*.035)*r);dummy.scale.set(w*.56,.077,.15);dummy.rotation.set(a,side*.30,0);dummy.updateMatrix();lugs.setMatrixAt(j++,dummy.matrix);}}
  lugs.castShadow=true;lugs.receiveShadow=true;p.add(lugs);
  wheels.push(p);
 }
 g.userData.wheels=wheels;return g;
}
