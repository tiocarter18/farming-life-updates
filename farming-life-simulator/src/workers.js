import * as THREE from 'three';
// Shared low-poly geometry and fabric materials keep animated farm workers inexpensive on Android.
const sphere=new THREE.SphereGeometry(1,9,7),cylinder=new THREE.CylinderGeometry(1,1,1,8),box=new THREE.BoxGeometry(1,1,1),hatBrim=new THREE.CylinderGeometry(1,1,.10,18);
const material=(color,roughness=.9)=>new THREE.MeshStandardMaterial({color,roughness});
const skins=[material('#af7652'),material('#80523d'),material('#d0a282'),material('#986340')];
const shirts=[material('#9b4e36'),material('#c3a66a'),material('#446c82'),material('#708447')],jeans=material('#394e61'),boots=material('#48372a'),hat=material('#c4a36b'),band=material('#76532f'),tool=material('#838a86',.55),wood=material('#76533b'),hair=material('#3e2b24'),eye=material('#30261f');
function part(p,g,m,x,y,z,sx,sy,sz){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;}
function joint(p,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g;}
export function createWorker(id){
 const root=new THREE.Group(),skin=skins[id%skins.length],shirt=shirts[id%shirts.length];
 const hip=joint(root,0,.89,0),body=joint(hip,0,0,0);
 part(body,sphere,shirt,0,.29,0,.245,.42,.145);
 part(body,box,jeans,0,.015,0,.38,.20,.24);
 part(body,cylinder,skin,0,.74,0,.075,.13,.075);
 const head=joint(body,0,.88,0);
 part(head,sphere,skin,0,0,0,.13,.17,.12);
 part(head,sphere,hair,0,.06,-.048,.132,.135,.09);
 for(const sign of [-1,1]){part(head,sphere,skin,sign*.128,-.004,0,.032,.05,.03);part(head,sphere,eye,sign*.048,.025,.108,.016,.011,.012);}
 part(head,sphere,skin,0,-.015,.122,.032,.035,.035);
 part(head,hatBrim,hat,0,.11,0,.255,.40,.235);
 part(head,sphere,hat,0,.17,0,.15,.11,.145);part(head,cylinder,band,0,.115,0,.152,.04,.147);
 const arms=[],elbows=[],legs=[],knees=[];
 for(const sign of [-1,1]){
  const shoulder=joint(body,sign*.23,.56,0);shoulder.rotation.z=sign*.08;
  part(shoulder,sphere,shirt,0,-.11,0,.088,.165,.087);
  const elbow=joint(shoulder,0,-.25,0);
  part(elbow,sphere,skin,0,-.11,0,.065,.15,.062);part(elbow,sphere,skin,0,-.25,0,.067,.065,.065);
  const leg=joint(hip,sign*.105,-.06,0);part(leg,sphere,jeans,0,-.19,0,.102,.235,.105);
  const knee=joint(leg,0,-.40,0);part(knee,sphere,jeans,0,-.17,0,.078,.20,.085);part(knee,box,boots,0,-.32,.055,.17,.16,.29);
  arms.push(shoulder);elbows.push(elbow);legs.push(leg);knees.push(knee);
 }
 const hoe=joint(elbows[1],0,-.25,.01);hoe.rotation.x=-.65;
 part(hoe,cylinder,wood,0,-.45,0,.023,1.16,.023);part(hoe,box,tool,0,-1.04,.07,.23,.075,.14);
 root.scale.setScalar(1.12);return {root,body,hip,head,arms,elbows,legs,knees,hoe,id};
}
export function animateWorker(w,p,now,daylight,index){
 const {id,root,body,hip,head,arms,elbows,legs,knees,hoe}=w,t=now*.001+id*1.83;
 root.visible=true;
 // Row spacing follows the enlarged or relocated field. Workers stay between planting ridges.
 const rows=Math.max(3,Math.round(p.w/1.72)),gap=p.w/rows,lane=Math.min(rows-1,Math.max(1,Math.floor(rows*(index===0?.25:.75))));
 const range=Math.max(1,p.d/2-1.25),period=Math.max(8,range*2/.68),q=(t%period+period)%period/period;
 const moving=q<.68, travel=moving?q/.68:1;
 const dir=Math.floor(t/period)%2===0?1:-1;
 root.position.set(p.x-p.w/2+lane*gap,.06,p.z+dir*(-range+2*range*travel));
 root.rotation.y=dir===1?0:Math.PI;
 const gait=Math.sin(t*7),bend=Math.sin(t*4.2);
 hip.position.y=.89+(moving?Math.abs(gait)*.034:-.04*(.5+.5*bend));body.rotation.x=moving?.06:.32+.15*bend;
 head.rotation.x=moving?.02:-.16;head.rotation.y=.09*Math.sin(t);
 for(let k=0;k<2;k++){const sign=k===0?1:-1;legs[k].rotation.x=moving?sign*gait*.39:sign*.13;knees[k].rotation.x=moving?Math.max(0,-sign*gait)*.36:.21;arms[k].rotation.x=moving?-sign*gait*.28:-.72+sign*.11+.13*bend;elbows[k].rotation.x=moving?-.35:-.48-.22*bend;}
 hoe.rotation.x=moving?-1.05:-.3+.2*bend;hoe.visible=true;
}
