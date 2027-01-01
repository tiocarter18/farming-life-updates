import * as THREE from 'three';
const dummy=new THREE.Object3D(), tint=new THREE.Color();
const materials=new Map();
function mat(color,extra={}){const key=color+JSON.stringify(extra);if(!materials.has(key))materials.set(key,new THREE.MeshStandardMaterial({color,roughness:.88,...extra}));return materials.get(key);}
function createLeaf(){
 const p=[],idx=[];
 for(let i=0;i<=6;i++){const t=i/6,w=Math.sin(t*Math.PI)**.8;for(const x of [-1,0,1])p.push(x*w*.5,t,Math.sin(t*Math.PI)*.23+(x===0?.08:0));}
 for(let i=0;i<6;i++)for(let j=0;j<2;j++){let k=i*3+j;idx.push(k,k+1,k+3,k+1,k+4,k+3);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
// Render distinct plant silhouettes and produce using only a few instanced draws.
export function makeSpecialCrop(parent,plot,stage){
 const type=plot.crop, sizes={tomato:[1.72,1.5],potato:[1.72,1.4],wheat:[1.3,1.0],carrot:[1.7,1.1],beet:[1.72,1.35]};
 const [spacingX,spacingZ]=sizes[type];const rows=Math.max(3,Math.round(plot.w/spacingX)),cols=Math.max(3,Math.round(plot.d/spacingZ)),count=rows*cols;
 const growth=.25+stage*.15,ripe=stage>=4, batch=new Map();
 const leafColor={tomato:'#3b6c34',potato:'#55783b',carrot:'#497e35',beet:'#536d35',wheat:'#a6a34b'}[type];
 function add(key,geometry,material,capacity){const o=new THREE.InstancedMesh(geometry,material,capacity);o.castShadow=true;o.receiveShadow=true;parent.add(o);batch.set(key,{o,i:0});}
 function set(key,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,shade=0){const b=batch.get(key);dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();b.o.setMatrixAt(b.i,dummy.matrix);if(shade){tint.setScalar(shade);b.o.setColorAt(b.i,tint);}b.i++;}
 add('stem',new THREE.CylinderGeometry(.055,.07,1,5),mat(type==='beet'?'#a94757':type==='wheat'?(ripe?'#bf9b47':'#678944'):'#577a39'),count*(type==='wheat'?3:1));
 add('leaf',createLeaf(),mat(type==='wheat'&&ripe?'#c9b465':leafColor,{side:THREE.DoubleSide}),count*(type==='wheat'?6:type==='carrot'?9:6));
 if(type==='tomato'&&ripe)add('fruit',new THREE.SphereGeometry(1,8,6),mat('#c33523'),count*3);
 if(type==='potato'&&stage>=3)add('fruit',new THREE.SphereGeometry(1,5,4),mat('#d2c7e7'),count*2);
 if(type==='carrot'&&ripe)add('fruit',new THREE.ConeGeometry(1,1,7),mat('#d68231'),count);
 if(type==='beet'&&ripe)add('fruit',new THREE.SphereGeometry(1,8,6),mat('#8c244c'),count);
 if(type==='wheat'&&stage>=3)add('fruit',new THREE.SphereGeometry(1,7,5),mat(ripe?'#d9b75d':'#a7aa56'),count*9);
 let j=0;
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++,j++){
  const x=-plot.w/2+(r+.5)*plot.w/rows,z=-plot.d/2+(c+.5)*plot.d/cols,h=growth*(type==='tomato'?1.23:type==='wheat'?1.45:type==='potato'?.65:type==='carrot'?.73:.62),v=.83+.17*Math.sin(j*2.34);
  if(type==='wheat'){
   for(let k=0;k<3;k++){const a=k*2.094+j*.71,px=x+Math.cos(a)*.15,pz=z+Math.sin(a)*.15,hh=h*(.84+k*.08);set('stem',px,hh*.5,pz,.48,hh,.48);for(let l=0;l<2;l++)set('leaf',px,hh*(.33+l*.20),pz,.13,hh*.39,.2,.86,a+l*2.9,.35,v);if(batch.has('fruit'))for(let l=0;l<3;l++)set('fruit',px,hh*.89+l*.071,pz,.063,hh*.10,.057,.1,a+l*.9,0,v);}
   continue;
  }
  set('stem',x,h*.45,z,.7,h*.9,.7);
  const n=type==='carrot'?9:6;
  for(let l=0;l<n;l++){
   const a=l*Math.PI*2/n+j*.84;const yy=type==='tomato'?h*(.28+.085*l):h*.15;const width=(type==='carrot'?.17:type==='beet'?.64:type==='potato'?.48:.43)*growth;
   set('leaf',x,yy,z,width,h*(type==='carrot'?.72:.61),.28*growth,0,a,(l%2?1:-1)*(type==='carrot'?.43:.88),v);
  }
  if(!batch.has('fruit'))continue;
  if(type==='tomato'){for(let k=0;k<3;k++){const a=k*2.1+j;set('fruit',x+.22*Math.cos(a),h*(.44+.13*k),z+.22*Math.sin(a),.115,.107,.115,0,a,0,v);}}
  else if(type==='potato'){for(let k=0;k<2;k++)set('fruit',x+(k?-.11:.11),h*.90,z,.087,.045,.087);}
  else if(type==='carrot')set('fruit',x,.045,z,.08,.15,.08,Math.PI,0,0);
  else if(type==='beet')set('fruit',x,.09,z,.15,.14,.15);
 }
 for(const {o,i} of batch.values()){o.count=i;o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;o.computeBoundingSphere();}
}
