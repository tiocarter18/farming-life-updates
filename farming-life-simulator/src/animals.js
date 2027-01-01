import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {farmTextures} from './farm-textures.js';
const prototypes={};
const mats={};
function mat(name,color,extra={}){return mats[name]??(mats[name]=new THREE.MeshStandardMaterial({color,roughness:.87,...extra}));}
const skin=mat('skin','#eae4d8'),brown=mat('brown','#9c694c'),cream=mat('cream','#f0e9d6'),dark=mat('dark','#25231f'),hoof=mat('hoof','#45403b'),nose=mat('nose','#98827b',{roughness:.58}),nostril=mat('nostril','#3b2825'),earInner=mat('earInner','#b98c80'),horn=mat('horn','#b7a17f'),eye=mat('eye','#10100d',{roughness:.13}),eyeGlint=mat('glint','#ece4c4',{roughness:.25}),udder=mat('udder','#ca9b90'),chestnut=mat('chestnut','#ba7548'),featherDark=mat('featherDark','#573326'),featherLight=mat('featherLight','#b88b65'),whiteFeather=mat('whiteFeather','#e9e4cb'),comb=mat('comb','#c13229',{roughness:.70}),beak=mat('beak','#d3a352'),legSkin=mat('legSkin','#b18947');
let texturesStarted=false;
function attachTextures(){if(texturesStarted)return;texturesStarted=true;const loader=new THREE.TextureLoader();
 for(const [key,m,repeat] of [['cow',skin,1],['hen',chestnut,2]]){const uri=farmTextures[key];if(!uri)continue;loader.load(uri,t=>{t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat,repeat);t.anisotropy=4;m.map=t;m.color.set('#ffffff');m.bumpMap=t;m.bumpScale=key==='cow'?.022:.018;m.needsUpdate=true;},undefined,()=>{});}}
const ellipsoid=new THREE.SphereGeometry(1,18,12),tubeUnit=new THREE.CylinderGeometry(.85,1,1,12),coneUnit=new THREE.ConeGeometry(1,1,12),capsule=new THREE.CapsuleGeometry(.5,.8,4,10),toeUnit=new THREE.CylinderGeometry(.60,1,1,8);
const dummy=new THREE.Object3D(),up=new THREE.Vector3(0,1,0);
function pieces(){return new Map();}
function piece(set,geo,m,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){
 const g=geo.clone();dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();g.applyMatrix4(dummy.matrix);if(!set.has(m))set.set(m,[]);set.get(m).push(g);
}
function blob(set,m,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){piece(set,ellipsoid,m,x,y,z,sx,sy,sz,rx,ry,rz);}
function link(set,m,a,b,r1,r2=r1){
 const pa=new THREE.Vector3(...a),pb=new THREE.Vector3(...b),d=pb.clone().sub(pa);const g=new THREE.CylinderGeometry(r2,r1,d.length(),10,1);dummy.position.copy(pa).addScaledVector(d,.5);dummy.quaternion.setFromUnitVectors(up,d.normalize());dummy.scale.set(1,1,1);dummy.updateMatrix();g.applyMatrix4(dummy.matrix);if(!set.has(m))set.set(m,[]);set.get(m).push(g);
}
function commit(set,parent){for(const [m,parts] of set){const g=parts.length===1?parts[0]:mergeGeometries(parts,false);if(parts.length>1)parts.forEach(p=>p.dispose());if(!g)continue;const o=new THREE.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;parent.add(o);}}
function joint(parent,name,x=0,y=0,z=0){const j=new THREE.Group();j.name=name;j.position.set(x,y,z);parent.add(j);return j;}
// Continuous, rounded torso from longitudinal cross-sections: flatter back, full rib cage and tapered shoulders/rump.
function cowTorso(){
 const rings=[[-1.02,.075,.11,1.10],[-.88,.31,.33,1.12],[-.59,.43,.46,1.15],[-.18,.49,.47,1.12],[.23,.48,.46,1.10],[.63,.43,.44,1.12],[.91,.30,.31,1.13],[1.04,.05,.07,1.12]];
 const n=24,verts=[],uv=[],index=[];
 for(let i=0;i<rings.length;i++){const [z,w,h,y]=rings[i];for(let j=0;j<=n;j++){const a=j/n*Math.PI*2,sy=Math.sin(a);verts.push(Math.cos(a)*w,y+sy*h*(sy>0?.83:1),z);uv.push(j/n,i/(rings.length-1));}}
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,b=a+n+1;index.push(a,a+1,b,a+1,b+1,b);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();return g;
}
const torsoGeo=cowTorso();
function makeCowPrototype(variant){
 const root=new THREE.Group(),coat=variant===1?brown:skin,secondary=variant===1?cream:dark;
 const body=joint(root,'body'),b=pieces();
 piece(b,torsoGeo,coat,0,0,0,1,1,1);
 blob(b,coat,0,1.17,-.65,.39,.43,.45);blob(b,coat,0,1.14,.70,.40,.43,.39);
 // Breast and dewlap, abdomen, udder and subtle rear muscles.
 blob(b,coat,0,.99,-.84,.26,.32,.27,-.15);blob(b,coat,0,.91,.19,.33,.29,.48);
 blob(b,udder,0,.73,.54,.235,.16,.24);
 for(const x of [-.105,.105])for(const z of [.43,.64])blob(b,udder,x,.59,z,.034,.095,.034);
 // Natural solid patches on the legs and hips complement the UV hair texture.
 if(variant===1){blob(b,dark,0,1.31,.75,.33,.19,.27);blob(b,cream,0,.93,.0,.28,.13,.42);}
 commit(b,body);
 const head=joint(body,'head',0,1.39,-.69),h=pieces();
 // The neck slopes down and forward from the shoulder; head has cheek, brow and jaw volumes.
 blob(h,coat,0,-.045,-.20,.29,.33,.38,.32);
 blob(h,coat,0,.03,-.51,.24,.29,.34,.20);
 blob(h,coat,0,-.12,-.58,.215,.18,.25,.23);
 blob(h,variant===1?dark:nose,0,-.18,-.83,.22,.125,.16,-.03);
 blob(h,nose,0,-.225,-.84,.19,.055,.11);
 for(const sign of [-1,1]){
  blob(h,nostril,sign*.102,-.17,-.965,.044,.029,.022,.16,sign*.18,0);
  blob(h,eye,sign*.212,.08,-.60,.039,.046,.048,.05,0,0);
  blob(h,eyeGlint,sign*.239,.095,-.621,.012,.014,.012);
  // Wide oval ear with a softer inner ear and tapered horn.
  blob(h,secondary,sign*.28,.185,-.41,.18,.075,.105,.1,sign*.15,sign*.18);
  blob(h,earInner,sign*.29,.173,-.46,.126,.041,.071,.1,sign*.15,sign*.18);
  if(variant===1){link(h,horn,[sign*.135,.25,-.47],[sign*.19,.35,-.43],.041,.027);link(h,horn,[sign*.19,.35,-.43],[sign*.235,.38,-.37],.027,.003);}
 }
 if(variant===0){blob(h,cream,0,.18,-.59,.082,.124,.065,.08);}
 commit(h,head);
 // Four individually articulated front and rear legs, knees and cloven hooves.
 for(let i=0;i<4;i++){
  const sign=i%2===0?-1:1,front=i<2,z=front?-.63:.67,hip=joint(body,'leg'+i,sign*.31,.99,z);
  const a=pieces();blob(a,coat,0,-.15,front?0:.015,front?.112:.15,.26,front?.125:.17,front?.03:-.12);
  link(a,coat,[0,-.10,0],[0,-.46,front?.015:.055],.095,.063);
  blob(a,coat,0,-.46,front?.015:.055,.075,.087,.085);commit(a,hip);
  const knee=joint(hip,'knee'+i,0,-.46,front?.015:.055),l=pieces();
  link(l,front?coat:secondary,[0,0,0],[0,-.35,-.045],.061,.044);
  blob(l,hoof,-.029,-.37,-.06,.047,.07,.090);blob(l,hoof,.029,-.37,-.06,.047,.07,.090);
  commit(l,knee);
 }
 const tail=joint(body,'tail',0,1.42,.89),ta=pieces();
 link(ta,secondary,[0,0,0],[0,-.24,.12],.035,.031);link(ta,secondary,[0,-.24,.12],[0,-.51,.13],.031,.022);link(ta,secondary,[0,-.51,.13],[0,-.64,.08],.022,.015);
 blob(ta,dark,0,-.67,.08,.057,.12,.047,-.11);commit(ta,tail);
 return root;
}
function makeChickenPrototype(variant){
 const root=new THREE.Group(),coat=variant===1?whiteFeather:chestnut,wing=variant===1?cream:featherLight,tailMat=variant===1?whiteFeather:featherDark;
 const body=joint(root,'body'),b=pieces();
 blob(b,coat,0,.31,.025,.235,.247,.365,.04);blob(b,coat,0,.30,-.20,.178,.217,.19,-.15);
 blob(b,coat,0,.455,-.20,.123,.178,.136,-.32);
 // Layered wing feathers with a curved outline and darker primary tips.
 for(const sign of [-1,1]){
  blob(b,wing,sign*.177,.32,.015,.094,.167,.245,-.24,sign*.10,sign*.17);
  for(let j=0;j<4;j++)blob(b,j===3?tailMat:wing,sign*(.202+j*.008),.35-j*.029,.035+j*.058,.045,.08,.154,-.15,sign*.10,sign*.12);
 }
 commit(b,body);
 const tail=joint(body,'tail',0,.39,.30),t=pieces();
 for(let j=-2;j<=2;j++){const a=j*.15;blob(t,tailMat,j*.041,.09,.09+Math.abs(j)*.01,.052,.208,.070,-.61,a,j*.15);}
 commit(t,tail);
 const head=joint(body,'head',0,.43,-.22),h=pieces();blob(h,coat,0,.13,-.025,.128,.175,.129,-.23);blob(h,coat,0,.225,-.093,.121,.125,.13);
 // Chicken bill, comb and wattles.
 const bill=coneUnit.clone();dummy.position.set(0,.198,-.225);dummy.rotation.set(-Math.PI/2,0,0);dummy.scale.set(.062,.146,.053);dummy.updateMatrix();bill.applyMatrix4(dummy.matrix);h.set(beak,[bill]);
 for(const sign of [-1,1]){blob(h,eye,sign*.107,.243,-.137,.019,.023,.022);blob(h,eyeGlint,sign*.120,.250,-.146,.007,.008,.007);blob(h,comb,sign*.027,.145,-.151,.032,.073,.035);}
 for(let j=0;j<4;j++){blob(h,comb,0,.338+Math.sin(j*.9)*.016,-.155+j*.044,.032,.07- j*.005,.034,.1);}
 commit(h,head);
 for(let i=0;i<2;i++){const sign=i?1:-1,g=joint(body,'leg'+i,sign*.083,.215,.01),p=pieces();
 link(p,legSkin,[0,0,0],[0,-.135,-.011],.022,.016);
 link(p,legSkin,[0,-.135,-.01],[0,-.181,-.035],.017,.014);
 for(let k=-1;k<=1;k++)link(p,legSkin,[0,-.184,-.034],[k*.047,-.192,-.111+Math.abs(k)*.015],.012,.005);
 link(p,legSkin,[0,-.184,-.025],[0,-.192,.027],.011,.005);
 commit(p,g);}
 return root;
}
function prototype(kind,variant){const key=kind+variant;if(!prototypes[key])prototypes[key]=kind==='cow'?makeCowPrototype(variant):makeChickenPrototype(variant);return prototypes[key];}
export function createAnimal(kind,variant,index=0){
 attachTextures();const model=prototype(kind,variant).clone(true);model.name=kind+'-'+index;
 const scale=kind==='cow'? .96+(index%5)*.032:.76+(index%4)*.025;model.scale.setScalar(scale);
 const body=model.getObjectByName('body'),head=model.getObjectByName('head'),tail=model.getObjectByName('tail'),legs=[],knees=[];
 for(let i=0;i<(kind==='cow'?4:2);i++){legs.push(model.getObjectByName('leg'+i));knees.push(model.getObjectByName('knee'+i));}
 model.userData.rig={body,head,tail,legs,knees};
 return model;
}
export function animateAnimal(a,elapsed){
 const t=elapsed/1000,theta=a.phase+t*(a.type==='cow'?.11:.23)+.33*Math.sin(t*.37+a.phase),gait=t*(a.type==='cow'?4:7)+a.phase*3;
 const slow=(1+Math.cos(t*.37+a.phase))/2;const radius=a.type==='cow'?1.13:1.00,rig=a.obj.userData.rig;
 a.obj.position.x=a.x+Math.cos(theta)*radius;a.obj.position.z=a.z+Math.sin(theta)*radius;a.obj.rotation.y=Math.PI-theta;
 const grazing=Math.max(0,Math.sin(t*.45+a.phase)-.15);
 if(a.type==='cow'){
  rig.body.position.y=.015*Math.sin(gait*2)*slow;
  rig.head.rotation.x=-.72*grazing+Math.sin(gait)*.025*slow;rig.head.rotation.y=.07*Math.sin(t*.65+a.phase);
  rig.tail.rotation.z=Math.sin(t*(1.4+slow*.5)+a.phase)*.22;rig.tail.rotation.x=.10*Math.sin(t*1.3);
  rig.legs.forEach((leg,i)=>{const shift=(i===0||i===3)?0:Math.PI;leg.rotation.x=Math.sin(gait+shift)*.25*slow;rig.knees[i].rotation.x=-Math.max(0,Math.sin(gait+shift+.5))*.20*slow;});
 }else{
  rig.body.position.y=.016*Math.abs(Math.sin(gait))*slow;
  rig.head.rotation.x=-Math.max(0,Math.sin(t*2.25+a.phase)-.30)*.85;rig.head.position.z=-.22+.035*Math.sin(gait)*slow;
  rig.tail.rotation.z=.08*Math.sin(gait);rig.tail.rotation.x=.06*Math.sin(t*1.7);
  rig.legs.forEach((leg,i)=>leg.rotation.x=Math.sin(gait+i*Math.PI)*.38*slow);
 }
}
