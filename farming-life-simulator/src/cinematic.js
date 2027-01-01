import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {cinematicAssets} from './cinematic-assets.js';
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
export const INTRO_SECONDS=18;
export function introPhase(t){if(t<2.55)return 'brand';if(t<6.75)return 'plant';if(t<7.15)return 'transition';if(t<11.25)return 'harvest';if(t<11.65)return 'transportFade';if(t<15.65)return 'truck';if(t<INTRO_SECONDS)return 'title';return 'done';}
export function createCinematic(renderer,sound,onFinish=()=>{}){
 const by=id=>document.getElementById(id),overlay=by('intro'),brand=by('introBrand'),title=by('introTitle'),caption=by('introCaption'),shade=by('introFade'),progress=by('introProgress'),audioButton=by('introSound');
 const world=new THREE.Scene();world.background=new THREE.Color('#c1d5d3');world.fog=new THREE.Fog('#c3c4ac',34,133);
 const camera=new THREE.PerspectiveCamera(43,1,.15,180),hemi=new THREE.HemisphereLight('#deebf5','#7b664b',1.42),sun=new THREE.DirectionalLight('#ffe0a6',3.9);sun.position.set(-24,16,-14);sun.castShadow=true;const shadowSize=innerWidth<1100?1024:2048;sun.shadow.mapSize.set(shadowSize,shadowSize);Object.assign(sun.shadow.camera,{left:-27,right:27,top:27,bottom:-27,near:.5,far:80});sun.shadow.normalBias=.025;sun.shadow.bias=-.00016;sun.shadow.radius=3;world.add(hemi,sun,sun.target);
 const mats=[],geos=[],textures=[],dummy=new THREE.Object3D();let disposed=false;
 function mat(color,extra={}){const m=new THREE.MeshStandardMaterial({color,roughness:.81,...extra});mats.push(m);return m;}
 const boxG=new THREE.BoxGeometry(1,1,1),roundedG=new RoundedBoxGeometry(1,1,1,2,.065),cylG=new THREE.CylinderGeometry(1,1,1,32),ballG=new THREE.IcosahedronGeometry(1,2);geos.push(boxG,roundedG,cylG,ballG);
 function mesh(g,m,parent,x,y,z,sx=1,sy=1,sz=1,shadow=true){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=shadow;o.receiveShadow=true;parent.add(o);return o;}
 const box=(p,m,x,y,z,w,h,d)=>mesh(boxG,m,p,x,y,z,w,h,d);
 const rounded=(p,m,x,y,z,w,h,d)=>mesh(roundedG,m,p,x,y,z,w,h,d);
 const ball=(p,m,x,y,z,w,h,d)=>mesh(ballG,m,p,x,y,z,w,h,d);
 function cyl(p,m,x,y,z,r,h,r2=r){return mesh(cylG,m,p,x,y,z,r,h,r2);}
 function group(p,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g;}
 const paint=new THREE.MeshPhysicalMaterial({color:'#256a2d',metalness:.27,roughness:.29,clearcoat:.88,clearcoatRoughness:.23});mats.push(paint);
 const green=paint,greenL=mat('#398348',{metalness:.23,roughness:.36}),rubber=mat('#22231f',{roughness:.95}),rim=mat('#e8b827',{metalness:.52,roughness:.36}),dark=mat('#1b2122'),metal=mat('#8b928e',{metalness:.72,roughness:.32}),glass=mat('#82abb2',{metalness:.1,roughness:.12,transparent:true,opacity:.30,depthWrite:false,side:THREE.DoubleSide}),light=mat('#fdf0c4',{emissive:'#f7d38b',emissiveIntensity:.62}),red=mat('#a43d2c',{metalness:.18}),amber=mat('#cf9744'),soil=mat('#98603a'),furrow=mat('#69472e'),straw=mat('#aa8750'),greenEarth=mat('#6f853f'),leaf=mat('#456338'),leaf2=mat('#607a3e'),pod=mat('#ba9d57'),stemMat=mat('#8a713f');
 let randSeed=112;const rand=()=>((randSeed=Math.imul(randSeed,1664525)+1013904223|0)>>>0)/4294967296;
 // Soil and distant green hills; rich row geometry adds close-up texture.
 function soilTexture(){const c=document.createElement('canvas');c.width=c.height=128;const c2=c.getContext('2d');const a=c2.createImageData(128,128);for(let i=0;i<a.data.length;i+=4){const n=(rand()-.5)*34;a.data[i]=145+n;a.data[i+1]=95+n;a.data[i+2]=59+n;a.data[i+3]=255;}c2.putImageData(a,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(14,20);return t;}
 const tex=soilTexture();textures.push(tex);soil.map=tex;soil.color.set('#ffffff');const roadMat=mat('#ad8862',{map:tex,roughness:.97});
 function loadPhoto(name,apply){const url=cinematicAssets[name];if(!url)return;const loader=new THREE.TextureLoader();loader.load(url,t=>{if(disposed){t.dispose();return;}textures.push(t);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities?.getMaxAnisotropy?.()||1);apply(t);},undefined,()=>{});}
 loadPhoto('soil',t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(12,17);soil.map=t;soil.bumpMap=t;soil.bumpScale=.075;soil.roughness=.96;soil.needsUpdate=true;furrow.map=t;furrow.bumpMap=t;furrow.bumpScale=.05;furrow.needsUpdate=true;const roadTex=t.clone();roadTex.repeat.set(2.4,21);roadTex.needsUpdate=true;textures.push(roadTex);roadMat.map=roadTex;roadMat.bumpMap=roadTex;roadMat.bumpScale=.045;roadMat.needsUpdate=true;});
 loadPhoto('sky',t=>{t.mapping=THREE.EquirectangularReflectionMapping;world.background=t;world.backgroundIntensity=.94;world.environment=t;world.environmentIntensity=.43;world.backgroundRotation.y=Math.PI*.36;world.environmentRotation.y=Math.PI*.36;});
 // High-frequency terrain relief with weathered furrows, soil clods and stubble.
 box(world,greenEarth,0,-.25,0,170,.42,180);
 box(world,soil,0,-.03,0,43,.10,62);
 for(let x=-20;x<=20;x+=1.1){const r=box(world,furrow,x,.003,0,.19,.035,61.5);r.castShadow=false;}
 const road=box(world,roadMat,28,-.005,0,8.4,.09,122);road.castShadow=false;
 for(const x of [25.7,30.3]){const r=box(world,mat('#987454',{roughness:1}),x,.043,0,.37,.012,120);r.castShadow=false;}
 const gravelG=new THREE.IcosahedronGeometry(1,0);geos.push(gravelG);const gravel=new THREE.InstancedMesh(gravelG,mat('#92745c'),850);
 for(let i=0;i<850;i++){const x=28+(rand()-.5)*8,z=(rand()-.5)*119,r=.025+rand()*.065;dummy.position.set(x,.057,z);dummy.rotation.set(rand()*3,rand()*4,rand()*3);dummy.scale.set(r,r*.35,r*.66);dummy.updateMatrix();gravel.setMatrixAt(i,dummy.matrix);}gravel.receiveShadow=true;world.add(gravel);
 // Rough wooden fence and wire at the roadside.
 const fenceMat=mat('#877657');for(let z=-58;z<62;z+=4){const q=box(world,fenceMat,33.6,.54,z,.13,1.14,.15);q.rotation.z=(rand()-.5)*.12;}for(const y of [.38,.83])box(world,mat('#8d8f78',{metalness:.45}),33.6,y,1,.025,.025,120);

 const clodG=new THREE.IcosahedronGeometry(1,0);geos.push(clodG);const clodMat=mat('#9a643e'),clods=new THREE.InstancedMesh(clodG,clodMat,1800);
 for(let i=0;i<1800;i++){const xx=(rand()-.5)*42,zz=(rand()-.5)*61,sz=.034+rand()*.13;dummy.position.set(xx,sz*.25,zz);dummy.rotation.set(rand()*3,rand()*6,rand()*3);dummy.scale.set(sz,sz*(.38+rand()*.25),sz*(.7+rand()*.75));dummy.updateMatrix();clods.setMatrixAt(i,dummy.matrix);const tint=new THREE.Color().setHSL(.068+rand()*.02,.25+rand()*.16,.31+rand()*.13);clods.setColorAt(i,tint);}clods.receiveShadow=true;world.add(clods);
 // Distant irregular tree belts and rolling farmland soften into atmospheric haze.
 for(let i=0;i<12;i++){const x=-73+i*13,z=-44-rand()*9;ball(world,greenEarth,x,-3.0,z,16+rand()*6,4.5+rand()*6,13+rand()*8);}
 const trees=group(world);
 for(let i=0;i<32;i++){const x=(rand()-.5)*139,z=-39-rand()*26,scale=.7+rand()*1.2;const g=group(trees,x,0,z);cyl(g,furrow,0,1.2*scale,0,.13*scale,2.4*scale);for(let j=0;j<5;j++){const a=j*2.4;ball(g,j%2?leaf:leaf2,Math.sin(a)*.7*scale,(2.8+rand())*scale,Math.cos(a)*.7*scale,(.7+rand()*.5)*scale,(1.1+rand()*.5)*scale,(.8+rand()*.5)*scale);}}
 const wheelNodes=[];
 const tireSide=new THREE.TorusGeometry(1,.21,8,36);geos.push(tireSide);
 function wheel(parent,x,z,r,w,y=r){const g=group(parent,x,y,z);const tire=cyl(g,rubber,0,0,0,r*.96,w);tire.rotation.z=Math.PI/2;for(const sign of [-1,1]){const side=mesh(tireSide,rubber,g,sign*w*.43,0,0,r*.78,r*.78,r*.40);side.rotation.y=Math.PI/2;}
 const hub=cyl(g,rim,0,0,0,r*.53,w+.035);hub.rotation.z=Math.PI/2;const disk=cyl(g,metal,0,0,0,r*.17,w+.075);disk.rotation.z=Math.PI/2;
 for(let k=0;k<8;k++){const a=k*Math.PI*2/8;const b=cyl(g,dark,0,Math.cos(a)*r*.31,Math.sin(a)*r*.31,.039,w+.072);b.rotation.z=Math.PI/2;}
 const lugs=new THREE.InstancedMesh(roundedG,rubber,48);let k=0;for(let j=0;j<24;j++){const a=j*Math.PI*2/24;for(const sign of [-1,1]){dummy.position.set(sign*w*.25,Math.cos(a+sign*.04)*r,Math.sin(a+sign*.04)*r);dummy.rotation.set(a,sign*.34,0);dummy.scale.set(w*.54,.105,.18);dummy.updateMatrix();lugs.setMatrixAt(k++,dummy.matrix);}}lugs.castShadow=true;lugs.receiveShadow=true;g.add(lugs);wheelNodes.push(g);return g;}
 const seatMat=mat('#333934'),windowTrim=mat('#2b3030'),logoTrim=mat('#c9c6b2',{metalness:.3});
 const steeringGeo=new THREE.TorusGeometry(.16,.022,5,24);geos.push(steeringGeo);
 function cabin(p,y,z,w,h,d){const g=group(p,0,y,z);rounded(g,dark,0,0,0,w,.16,d);rounded(g,greenL,0,h,0,w+.2,.18,d+.2);for(const x of [-w/2,w/2])for(const zz of [-d/2,d/2])box(g,dark,x,h/2,zz,.105,h+.07,.105);
  for(const x of [-w/2,w/2]){box(g,glass,x,h*.52,0,.025,h*.85,d-.10);box(g,windowTrim,x,h*.3,0,.08,.065,d-.08);box(g,metal,x*1.013,h*.42,.15,.055,.04,.22);}
  for(const zz of [-d/2,d/2]){box(g,glass,0,h*.55,zz,w-.10,h*.89,.025);box(g,windowTrim,0,h*.22,zz,w-.05,.06,.055);}
  rounded(g,seatMat,0,.28,.16,.55,.15,.45);const back=rounded(g,seatMat,0,.53,.37,.52,.55,.14);back.rotation.x=-.12;rounded(g,dark,0,.45,-d*.34,.66,.32,.27);
  const stem=cyl(g,metal,0,.62,-d*.33,.035,.38);stem.rotation.x=.35;const steering=mesh(steeringGeo,dark,g,0,.82,-d*.35);steering.rotation.x=Math.PI*.31;
  const denim=mat('#50646b'),shirt=mat('#d3b991'),skin=mat('#b98a64');ball(g,denim,0,.37,.02,.23,.17,.27);ball(g,shirt,0,.69,.15,.24,.31,.18);ball(g,skin,0,1.05,.12,.13,.17,.13);cyl(g,mat('#9a8058'),0,1.15,.12,.18,.045,.18);ball(g,mat('#9a8058'),0,1.19,.12,.12,.08,.12);for(const sg of [-1,1]){const arm=ball(g,shirt,sg*.24,.69,-.06,.075,.10,.26);arm.rotation.x=-.18;ball(g,skin,sg*.16,.78,-.32,.07,.07,.08);}

  return g;
 }

 // Original wordmark textures; no vehicle mesh or game art is imported from another game.
 function labelMaterial(text,color,bg,font='bold 56px Arial'){const cv=document.createElement('canvas');cv.width=512;cv.height=96;const ctx=cv.getContext('2d');ctx.clearRect(0,0,512,96);if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,512,96);}ctx.font=font;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(text,256,49,490);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;textures.push(t);return mat('#ffffff',{map:t,transparent:!bg,depthWrite:!!bg,roughness:.40,metalness:.1,side:THREE.DoubleSide});}
 const johnMark=labelMaterial('JOHN DEERE','#f1ce41',null,'bold 61px Arial'),scaniaMark=labelMaterial('SCANIA','#e8e9e4',null,'900 74px Arial'),plateMark=labelMaterial('CARTER','#1c2529','#e2e3d6','bold 56px Arial');
 const decalG=new THREE.PlaneGeometry(1,1);geos.push(decalG);
 function sideLabel(parent,m,x,y,z,w,h,side){const o=mesh(decalG,m,parent,x,y,z,w,h,1,false);o.rotation.y=side*Math.PI/2;return o;}
 function frontLabel(parent,m,y,z,w,h){const o=mesh(decalG,m,parent,0,y,z,w,h,1,false);o.rotation.y=Math.PI;return o;}
 function tractor(p){const g=group(p);rounded(g,dark,0,1,0,1.8,.48,3.1);rounded(g,green,0,1.55,-.80,1.53,1.02,1.85);rounded(g,greenL,0,2.04,-.8,1.44,.11,1.76);rounded(g,dark,0,1.48,-1.75,1.42,.82,.14);for(let j=0;j<12;j++)box(g,metal,0,1.10+j*.06,-1.84,1.30,.022,.035);
  for(const x of [-.52,.52]){rounded(g,light,x,1.80,-1.86,.37,.18,.10);rounded(g,green,x*1.9,2.0,1.06,.68,.24,1.65);}
  cabin(g,1.53,.60,1.57,1.67,1.47);for(const x of [-.75,.75]){box(g,rim,x*1.022,1.91,-.78,.025,.065,1.45);sideLabel(g,johnMark,x*1.04,1.78,-.79,1.39,.23,Math.sign(x));for(let z=-1.31;z<-.3;z+=.15)box(g,dark,x*1.04,1.43,z,.04,.09,.035);box(g,metal,x*1.22,2.68,.19,.29,.035,.035);rounded(g,dark,x*1.43,2.68,.19,.24,.31,.12);}
  box(g,metal,-.97,1.55,.8,.13,.88,.12);for(let j=0;j<3;j++)rounded(g,metal,-1.04,1.05+j*.19,.80,.45,.07,.42);
  for(const x of [-1.05,1.05]){wheel(g,x,1.05,.91,.46);wheel(g,x,-1.25,.61,.35);}
  cyl(g,dark,.50,2.3,-.94,.08,.88);cyl(g,metal,.50,2.69,-.94,.09,.06);rounded(g,rim,0,3.46,.16,.18,.26,.18);for(const sg of [-1,1]){rounded(g,light,sg*.52,3.19,-.03,.28,.16,.12);box(g,metal,sg*.55,2.02,1.66,.08,.15,.18);}rounded(g,metal,0,.88,-2.08,.82,.40,.43);for(const x of [-.55,.55]){box(g,metal,x,.40,1.9,.12,.12,.67);box(g,red,x,1.92,1.81,.21,.10,.08);}
  return g;
 }
 const planting=group(world),plantTractor=tractor(planting);
 // Six-row tow-behind precision planter with hoppers, seed disks and support wheels.
 const planter=group(plantTractor,0,0,2.55);box(planter,metal,0,.64,.08,.17,.16,1.15);rounded(planter,red,0,.72,.88,5.9,.30,.48);rounded(planter,red,0,1.13,1.18,5.8,.55,.64);for(const sign of [-1,1])for(let i=0;i<4;i++)box(planter,dark,sign*(.5+i*.65),.78,1.52,.045,.12,.35);
 for(let i=0;i<6;i++){const x=(i-2.5)*.97;box(planter,amber,x,1.50,1.14,.70,.62,.68);box(planter,metal,x,.53,1.64,.12,.52,.13);const disk=cyl(planter,metal,x,.3,1.80,.34,.075);disk.rotation.z=Math.PI/2;wheel(planter,x,2.01,.27,.12);}
 wheel(planter,-2.5,.92,.38,.24);wheel(planter,2.5,.92,.38,.24);
 // Seed positions are revealed progressively behind the planter.
 const seedG=new THREE.SphereGeometry(.075,5,4);geos.push(seedG);const seeds=new THREE.InstancedMesh(seedG,pod,6*78);let n=0;
 for(let k=0;k<78;k++)for(let j=0;j<6;j++){dummy.position.set((j-2.5)*.97,.074,24-k*.58);dummy.scale.set(1,.6,1);dummy.rotation.set(0,0,0);dummy.updateMatrix();seeds.setMatrixAt(n++,dummy.matrix);}seeds.count=0;seeds.receiveShadow=true;planting.add(seeds);
 // Dust plumes follow both machines and disperse.
 const dustCanvas=document.createElement('canvas');dustCanvas.width=dustCanvas.height=64;const dc=dustCanvas.getContext('2d'),grad=dc.createRadialGradient(32,32,0,32,32,32);grad.addColorStop(0,'rgba(255,229,188,.52)');grad.addColorStop(.30,'rgba(231,185,131,.31)');grad.addColorStop(.70,'rgba(204,153,102,.10)');grad.addColorStop(1,'rgba(204,153,102,0)');dc.fillStyle=grad;dc.fillRect(0,0,64,64);const dustTex=new THREE.CanvasTexture(dustCanvas);textures.push(dustTex);
 function dust(p){const g=group(p),items=[];for(let i=0;i<17;i++){const dm=new THREE.SpriteMaterial({map:dustTex,color:'#eac69c',transparent:true,opacity:.16,depthWrite:false});mats.push(dm);const o=new THREE.Sprite(dm);g.add(o);items.push(o);}return {g,items};}
 const plantDust=dust(planting);
 function animateDust(item,x,z,t){item.g.position.set(x,0,z);item.items.forEach((o,i)=>{const v=(t*.55+i/17)%1;o.position.set(Math.sin(i*14.3+t*.65)*(.4+v*2.5),.18+v*.95,v*6.0);const scale=.45+v*2.9;o.scale.set(scale,scale*.54,1);o.material.opacity=.32*Math.sin(v*Math.PI);});}
 // Harvest shot: a combine and a tractor with an open grain trailer.
 const harvesting=group(world),combine=group(harvesting);rounded(combine,dark,0,1.12,.55,2.65,.40,4.6);rounded(combine,green,0,2.04,.85,2.62,1.75,3.6);rounded(combine,greenL,0,3.2,.95,2.54,.55,3.1);rounded(combine,dark,0,3.54,1.06,2.24,.24,2.45);cabin(combine,2.02,-1.26,2.07,1.54,1.25);for(const sign of [-1,1]){box(combine,rim,sign*1.32,2.32,.5,.025,.07,2.9);sideLabel(combine,johnMark,sign*1.325,2.17,.5,2.15,.27,sign);for(let i=0;i<11;i++)box(combine,dark,sign*1.33,2.65,1.55-i*.12,.035,.21,.04);}
 for(const x of [-1.03,1.03])for(const z of [-1.91,-.59])box(combine,dark,x,2.8,z,.11,1.55,.10);
 for(const x of [-1.46,1.46]){wheel(combine,x,-.72,1.05,.55);wheel(combine,x,1.69,.64,.38);box(combine,light,x*.58,3.35,-1.91,.36,.15,.10);}
 box(combine,metal,-1.47,2.00,-.25,.12,1.80,.16);for(let i=0;i<5;i++)box(combine,metal,-1.55,1.23+i*.33,-.24,.43,.07,.40);
 const auger=box(combine,green,2.35,3.25,.98,3.8,.23,.23);auger.rotation.z=.12;box(combine,dark,4.14,3.02,.98,.30,.56,.38);
 const header=group(combine,0,0,-3.16);box(header,green,0,.50,0,6.7,.52,1.28);box(header,metal,0,.23,-.79,6.8,.12,.38);
 for(let j=0;j<24;j++){const t=box(header,metal,-3.25+j*.28,.19,-1.01,.17,.055,.38);t.rotation.y=.35;}
 const reel=group(header,0,1.03,-.25);const shaft=cyl(reel,dark,0,0,0,.07,6.45);shaft.rotation.z=Math.PI/2;
 for(let i=0;i<6;i++){const a=i*Math.PI/3;const bar=box(reel,dark,0,Math.cos(a)*.48,Math.sin(a)*.48,6.40,.06,.06);for(const x of [-3.10,0,3.10]){const spoke=box(reel,metal,x,Math.cos(a)*.23,Math.sin(a)*.23,.06,.46,.045);spoke.rotation.x=a;}}
 for(const sign of [-1,1])box(header,green,sign*3.27,.9,.05,.20,1.08,.30);
 const grainTractor=tractor(harvesting);const trailer=group(grainTractor,0,0,3.55);box(trailer,metal,0,.58,-.55,.22,.20,1.35);box(trailer,red,0,1.1,.7,2.2,.70,3.50);for(const x of [-1.08,1.08])box(trailer,red,x,1.64,.7,.17,.65,3.5);for(const z of [-1.05,2.45])box(trailer,red,0,1.64,z,2.22,.65,.18);box(trailer,pod,0,1.61,.70,1.92,.06,3.17);for(const x of [-1.17,1.17])wheel(trailer,x,.95,.53,.31);
 const cropGeo=new THREE.CylinderGeometry(.018,.028,1,6),leafGeo=new THREE.SphereGeometry(1,6,4),podGeo=new THREE.CapsuleGeometry(.039,.15,2,5);geos.push(cropGeo,leafGeo,podGeo);
 const dryLeaf=mat('#b49a52',{roughness:.96}),dryPod=mat('#96743a',{roughness:.95}),altPod=mat('#c5a364',{roughness:.96});
 // Mature soybean stems, seed pods and curled leaves, individually varied.
 function soyRows(center){const data=[];for(let k=0;k<102;k++)for(let j=-17;j<=17;j++){const x=j*1.10;if((Math.abs(x)<3.20)!==center)continue;data.push([x+(rand()-.5)*.22,-28+k*.55,.62+rand()*.38,rand()*6.28]);}
 const stems=new THREE.InstancedMesh(cropGeo,stemMat,data.length),pods=new THREE.InstancedMesh(podGeo,dryPod,data.length*3),leaves=new THREE.InstancedMesh(leafGeo,dryLeaf,data.length*3);let n=0;
 for(const [x,z,h,angle] of data){dummy.position.set(x,h/2,z);dummy.scale.set(1,h,1);dummy.rotation.set(0,0,(rand()-.5)*.10);dummy.updateMatrix();stems.setMatrixAt(n,dummy.matrix);
  for(let q=0;q<3;q++){const a=angle+q*2.12,cy=h*(.45+.16*q);dummy.position.set(x+Math.cos(a)*.10,cy,z+Math.sin(a)*.10);dummy.scale.set(.85,.86+rand()*.40,.83);dummy.rotation.set(.18,a,.4+rand()*.4);dummy.updateMatrix();pods.setMatrixAt(n*3+q,dummy.matrix);
   dummy.position.set(x+Math.cos(a)*.16,cy+.07,z+Math.sin(a)*.16);dummy.scale.set(.17+rand()*.06,.037,.095);dummy.rotation.set(.23,a,.45+rand()*.8);dummy.updateMatrix();leaves.setMatrixAt(n*3+q,dummy.matrix);const color=new THREE.Color().setHSL(.095+rand()*.04,.29+rand()*.25,.38+rand()*.21);leaves.setColorAt(n*3+q,color);}
  n++;}
 for(const o of [stems,pods,leaves]){o.castShadow=true;o.receiveShadow=true;harvesting.add(o);}return {stems,pods,leaves,data};}
 const middle=soyRows(true);soyRows(false);
 const harvestDust=dust(harvesting);
 const grainStream=new THREE.InstancedMesh(seedG,pod,110);grainStream.frustumCulled=false;grainStream.castShadow=false;harvesting.add(grainStream);
 function animateGrain(z,t){for(let i=0;i<110;i++){const f=(i*.618+t*1.60)%1;dummy.position.set(4.11+.25*f+Math.sin(i*2.43)*.11*f,3.02-1.45*f*f,z+.98+Math.cos(i*2.1)*.16*f);dummy.rotation.set(0,0,0);dummy.scale.set(.57,.65,.57);dummy.updateMatrix();grainStream.setMatrixAt(i,dummy.matrix);}grainStream.instanceMatrix.needsUpdate=true;}
 // Original Scania-inspired 6x4 cab and 3-axle grain trailer, assembled with detailed parts.
 const transport=group(world),truck=group(transport);
 const truckPaint=new THREE.MeshPhysicalMaterial({color:'#34494b',roughness:.25,metalness:.37,clearcoat:.86,clearcoatRoughness:.15});mats.push(truckPaint);
 const bumper=mat('#303a3a',{roughness:.45}),chrome=mat('#b0b8b6',{metalness:.85,roughness:.23}),cabGlass=mat('#52727b',{metalness:.22,roughness:.10,transparent:true,opacity:.68,depthWrite:false}),grill=mat('#151c20',{roughness:.6}),trailerMetal=mat('#a9a69a',{metalness:.47,roughness:.63}),trailerRib=mat('#777b73',{metalness:.47,roughness:.54}),tarp=mat('#414d35',{roughness:.91}),truckWheels=[];
 function truckWheel(p,x,y,z,r,w){const o=group(p,x,y,z);const tire=cyl(o,rubber,0,0,0,r,w);tire.rotation.z=Math.PI/2;const side=cyl(o,chrome,0,0,0,r*.56,w+.06);side.rotation.z=Math.PI/2;const cap=cyl(o,dark,0,0,0,r*.19,w+.10);cap.rotation.z=Math.PI/2;for(let i=0;i<8;i++){const a=i*Math.PI/4;const bolt=cyl(o,chrome,0,Math.cos(a)*r*.36,Math.sin(a)*r*.36,.028,w+.095);bolt.rotation.z=Math.PI/2;}
 const treads=new THREE.InstancedMesh(roundedG,rubber,28);for(let i=0;i<28;i++){const a=i*Math.PI*2/28;dummy.position.set(0,Math.cos(a)*r*.98,Math.sin(a)*r*.98);dummy.rotation.set(a,0,0);dummy.scale.set(w*.94,.055,.11);dummy.updateMatrix();treads.setMatrixAt(i,dummy.matrix);}treads.castShadow=true;o.add(treads);truckWheels.push(o);}
 rounded(truck,bumper,0,.72,0,2.15,.38,6.15);rounded(truck,truckPaint,0,2.14,-1.70,2.49,2.45,2.83);
 // layered aerodynamic roof, cast cab panels and panoramic split windshield
 rounded(truck,truckPaint,0,3.58,-1.52,2.50,.75,2.63);rounded(truck,truckPaint,0,3.96,-1.55,2.33,.26,2.44);
 rounded(truck,grill,0,2.80,-3.13,2.21,1.06,.13);rounded(truck,cabGlass,0,2.89,-3.22,2.04,.83,.09);box(truck,grill,0,2.89,-3.28,.045,.82,.025);
 for(const sg of [-1,1]){
  rounded(truck,cabGlass,sg*1.257,2.82,-1.82,.026,.80,1.65);box(truck,grill,sg*1.27,2.39,-1.82,.045,.07,1.70);box(truck,chrome,sg*1.27,2.21,-1.53,.055,.085,.20);
  rounded(truck,truckPaint,sg*1.28,1.67,-1.8,.16,.92,1.90);for(let i=0;i<2;i++)box(truck,chrome,sg*1.18,1.05+i*.18,-1.65,.39,.06,.72);
  box(truck,grill,sg*1.45,2.71,-2.72,.48,.09,.10);rounded(truck,dark,sg*1.68,2.73,-2.69,.18,.43,.34);box(truck,chrome,sg*1.765,2.73,-2.69,.018,.36,.25);
  rounded(truck,light,sg*.79,1.35,-3.14,.43,.23,.12);box(truck,mat('#effde8',{emissive:'#efffe7',emissiveIntensity:1.8}),sg*.79,1.27,-3.22,.39,.042,.04);rounded(truck,amber,sg*1.10,1.35,-3.14,.12,.14,.09);
  rounded(truck,bumper,sg*.93,.91,-3.16,.48,.33,.18);
  // long side skirts, diesel tank, wheel arches
  rounded(truck,chrome,sg*.98,.96,-.10,.48,.62,1.20);rounded(truck,truckPaint,sg*1.17,1.27,.20,.19,.38,2.55);for(const z of [-2.10,1.06,2.36])rounded(truck,bumper,sg*1.13,1.11,z,.32,.19,1.28);
  rounded(truck,red,sg*.96,.91,3.05,.29,.18,.075);
 }
 // signature upper grille and horizontal slats, modelled rather than pasted.
 rounded(truck,grill,0,1.94,-3.14,2.22,.75,.13);for(let j=0;j<7;j++)rounded(truck,j%3===0?chrome:bumper,0,1.63+j*.092,-3.22,2.05,.031,.038);
 rounded(truck,truckPaint,0,2.30,-3.18,2.32,.21,.12);frontLabel(truck,scaniaMark,2.31,-3.254,1.16,.22);
 rounded(truck,bumper,0,.87,-3.20,2.48,.42,.18);box(truck,grill,0,1.02,-3.30,1.16,.11,.03);frontLabel(truck,plateMark,.81,-3.31,.62,.13);
 for(const z of [-2.13,1.00,2.34])for(const sg of [-1,1])truckWheel(truck,sg*1.06,.57,z,.57,.37);
 rounded(truck,metal,0,1.16,2.20,1.17,.13,.89);
 // Brazilian grain semitrailer: high ribbed side walls, ladder and three axles.
 const semi=group(truck,0,0,3.65);box(semi,bumper,0,.83,4.25,2.40,.30,9.2);rounded(semi,trailerMetal,0,1.55,4.43,2.45,.55,9.32);
 for(const sg of [-1,1]){rounded(semi,trailerMetal,sg*1.19,2.25,4.43,.14,1.68,9.35);for(let j=0;j<12;j++)box(semi,trailerRib,sg*1.30,2.25,.17+j*.78,.12,1.53,.115);rounded(semi,trailerRib,sg*1.23,3.11,4.43,.18,.10,9.43);rounded(semi,bumper,sg*1.18,1.20,4.4,.20,.13,8.66);for(let j=0;j<7;j++)box(semi,j%2?red:light,sg*1.31,1.33,.7+j*1.26,.017,.08,.24);
  for(let j=0;j<4;j++)box(semi,chrome,sg*1.27,1.59+j*.30,8.91,.07,.052,.36);
 }
 for(const z of [-.16,9.10]){rounded(semi,trailerMetal,0,2.24,z,2.42,1.69,.16);for(let i=0;i<4;i++)box(semi,trailerRib,-.85+i*.55,2.24,z+(z>0?.10:-.10),.11,1.55,.08);}
 const cargo=rounded(semi,pod,0,2.82,4.43,2.18,.41,9.0);cargo.castShadow=true;rounded(semi,tarp,0,3.15,.13,2.30,.17,.35);for(const sg of [-1,1]){for(const z of [5.74,7.06,8.36])truckWheel(semi,sg*1.06,.56,z,.56,.35);rounded(semi,red,sg*.84,1.12,9.2,.29,.16,.075);}
 const loadGeo=new THREE.IcosahedronGeometry(1,0);geos.push(loadGeo);const load=new THREE.InstancedMesh(loadGeo,pod,650);for(let i=0;i<650;i++){const x=(rand()-.5)*2.08,z=4.4+(rand()-.5)*8.9;dummy.position.set(x,3.0+.09*Math.cos(x*1.4)+rand()*.04,z);dummy.scale.set(.037,.022,.045);dummy.rotation.set(rand()*3,rand()*3,0);dummy.updateMatrix();load.setMatrixAt(i,dummy.matrix);}semi.add(load);
 const truckDust=dust(transport);
 transport.visible=false;truck.position.set(28,0,18);

 const stubbleG=new THREE.CylinderGeometry(.024,.033,.10,4);geos.push(stubbleG);const stubble=new THREE.InstancedMesh(stubbleG,straw,middle.data.length);let m=0;for(const [x,z] of [...middle.data].reverse()){dummy.position.set(x,.08,z);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();stubble.setMatrixAt(m++,dummy.matrix);}stubble.count=0;harvesting.add(stubble);
 planting.visible=false;harvesting.visible=false;
 let started=null,active=true,lastPhase='',lastTime=0,lastSound=0;
 function setStage(phase){if(phase===lastPhase)return;lastPhase=phase;brand.hidden=phase!=='brand';title.hidden=phase!=='title';caption.hidden=!['plant','harvest','truck'].includes(phase);caption.textContent=phase==='plant'?'Plantio da soja':phase==='harvest'?'Colheita da soja':phase==='truck'?'Transporte da safra':'';overlay.classList.toggle('intro-scene',phase!=='brand');planting.visible=phase==='plant'||phase==='transition';harvesting.visible=phase==='harvest'||phase==='transportFade';transport.visible=phase==='truck'||phase==='title';}
 function setCamera(x,y,z,tx,ty,tz){const size=renderer.getSize(new THREE.Vector2());camera.aspect=size.x/Math.max(1,size.y);camera.updateProjectionMatrix();camera.position.set(x,y,z);camera.lookAt(tx,ty,tz);sun.target.position.set(tx,0,tz);sun.position.set(tx-22,19,tz-15);sun.target.updateMatrixWorld();}
 function finish(){if(!active)return;active=false;disposed=true;window.removeEventListener('keydown',esc);overlay.hidden=true;sound.stopIntroMusic?.();sound.tick(false,1,performance.now(),0,0);world.traverse(o=>{if(o.isInstancedMesh)o.dispose();});for(const g of geos)g.dispose();for(const m of mats)m.dispose();for(const t of textures)t.dispose();if(sun.shadow.map)sun.shadow.map.dispose();onFinish();}
 by('introSkip').onclick=finish;audioButton.onclick=async()=>{const ok=await sound.enableIntro();audioButton.textContent=ok?'Som ativado':'Tente ativar o som';audioButton.disabled=!!ok;};const esc=e=>{if(active&&e.key==='Escape')finish();};window.addEventListener('keydown',esc);
 sound.startIntroMusic?.();
 function frame(now){
  if(!active)return false;if(started===null)started=now;const t=(now-started)/1000,phase=introPhase(t),dt=Math.min(.1,t-lastTime);lastTime=t;progress.style.width=clamp(t/INTRO_SECONDS)*100+'%';sound.syncIntroMusic?.(t);if(sound.introAudioReady?.()){audioButton.textContent='Som ativado';audioButton.disabled=true;}
  if(phase==='done'){finish();window.removeEventListener('keydown',esc);return false;}
  setStage(phase);
  if(phase==='brand'){shade.style.opacity=String(t>2.18?smooth((t-2.18)/.37):0);brand.style.opacity=String(smooth(t/.55)*(1-smooth((t-2.18)/.37)));return true;}
  if(phase==='plant'||phase==='transition'){
   const f=clamp((t-2.55)/4.20),z=15-f*25;plantTractor.position.set(0,0,z);seeds.count=6*Math.min(78,Math.max(0,Math.floor((24-(z+4.5))/.58)));animateDust(plantDust,0,z+3,t);
   const sweep=smooth(f);setCamera(8.0-1.0*sweep,2.75+1.05*sweep,z-7.4+13.4*sweep,0,1.45,z+.65);
   shade.style.opacity=String(phase==='transition'?smooth((t-6.75)/.30):1-smooth((t-2.55)/.42));
  }else if(phase==='harvest'||phase==='transportFade'){
   const f=clamp((t-7.15)/4.10),z=18-f*31;combine.position.set(0,0,z);grainTractor.position.set(4.3,0,z-3.5);reel.rotation.x-=dt*7;
   const cutZ=z-4.2,remaining=middle.data.filter(a=>a[1]<cutZ).length;middle.stems.count=remaining;middle.pods.count=remaining*3;middle.leaves.count=remaining*3;stubble.count=middle.data.length-remaining;
   animateGrain(z,t);animateDust(harvestDust,0,z+2.5,t);
   const sweep=smooth(f);setCamera(10.7+sweep*2.6,3.0+sweep*2.9,z-6+sweep*13,2.1,1.65,z);shade.style.opacity=String(phase==='transportFade'?smooth((t-11.25)/.31):1-smooth((t-7.15)/.42));
  }else{
   const f=clamp((t-11.65)/4.0),z=18-f*31;const sweep=smooth(f);truck.position.set(28,0,z);animateDust(truckDust,28,z+9,t);
   if(phase==='title'){const out=smooth((t-15.65)/(INTRO_SECONDS-15.65));truck.position.z=z-out*5;setCamera(40+out*13,5.4+out*8,truck.position.z-9-out*11,28,1.65,truck.position.z+2.8);shade.style.opacity=String(.16+out*.78);}
   else {setCamera(37.6+sweep*5,2.2+sweep*2.9,z-10.5+sweep*5.3,28,1.75,z+2.15);shade.style.opacity=String(1-smooth((t-11.65)/.42));}
   for(const w of truckWheels)w.rotation.x-=dt*12.6;
  }
  if(phase==='plant'||phase==='harvest'||phase==='transition'||phase==='transportFade')for(const w of wheelNodes)w.rotation.x-=dt*6.8;
  if(now-lastSound>150){lastSound=now;sound.tick(['plant','harvest','truck'].includes(phase),1,now,0,0);}
  renderer.render(world,camera);return true;
 }
 return {frame,finish,get active(){return active}};
}
