import * as THREE from 'three';

export const VEGETATION_DENSITY=Object.freeze({low:2300,medium:4400,high:6600,ultra:24000});
export const VEGETATION_LEVEL=Object.freeze({low:0,medium:1,high:2,ultra:3});
export function randomStream(seed=1973){return()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;}
export function treeBarkTexture(){
 const c=document.createElement('canvas');c.width=256;c.height=512;
 const ctx=c.getContext('2d'),im=ctx.createImageData(c.width,c.height),rnd=randomStream(319);
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
  const u=x/c.width*6.283,v=y/c.height*6.283;
  const grain=Math.sin(u*29+Math.sin(v*2+u*6)*.85)*.5+Math.sin(u*53+Math.sin(v*3)*1.2)*.22+Math.sin(u*13+v*.5)*.26;
  const crack=Math.pow(Math.max(0,Math.sin(u*17+Math.sin(v*2)*.45)),14),fleck=(rnd()-.5)*13;
  const val=124+grain*28-crack*44+fleck,i=(y*c.width+x)*4;
  im.data[i]=val*1.08;im.data[i+1]=val*.97;im.data[i+2]=val*.78;im.data[i+3]=255;
 }
 ctx.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}
export function crownTexture(){
 const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d'),rnd=randomStream(6102);
 ctx.fillStyle='#80934e';ctx.fillRect(0,0,256,256);
 // Hundreds of overlapping small leaf marks give the silhouette material
 // fine-scale detail even where the mesh resolves only a few pixels.
 for(let i=0;i<5200;i++){
  const x=rnd()*256,y=rnd()*256,a=rnd()*Math.PI*2,len=2.2+rnd()*5.3,w=.7+len*.31,v=.66+rnd()*.36;
  ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle='rgb('+Math.round(128*v)+','+Math.round(168*v)+','+Math.round(83*v)+')';ctx.beginPath();ctx.moveTo(-len,0);ctx.quadraticCurveTo(0,w*1.8,len,0);ctx.quadraticCurveTo(0,-w*1.8,-len,0);ctx.fill();ctx.strokeStyle='rgba(215,230,149,.24)';ctx.lineWidth=.45;ctx.beginPath();ctx.moveTo(-len*.7,0);ctx.lineTo(len*.7,0);ctx.stroke();ctx.restore();
 }
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}
export function crownGeometry(){
 const g=new THREE.IcosahedronGeometry(1,2),p=g.attributes.position,cols=[];
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+.13*Math.sin(x*9+y*5)*Math.cos(z*8-y*3)+.07*Math.sin(z*19+x*11);p.setXYZ(i,x*f,y*f,z*f);const a=.78+.18*(y+1)/2+.08*Math.sin(x*13+z*8);cols.push(a,a*1.02,a*.94);}
 g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));g.computeVertexNormals();return g;
}
export function pineGeometry(){
 const g=new THREE.CylinderGeometry(.035,1,1,24,5),p=g.attributes.position,cols=[];
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),fall=.90+.12*Math.sin(a*7+y*9)+.09*Math.cos(a*11-y*6);p.setXYZ(i,x*fall,y-(Math.abs(y+.5)<.02?.08*Math.sin(a*9):0),z*fall);const v=.60+.28*(y+.5)+.09*Math.sin(a*9);cols.push(v,v*1.06,v*.95);}
 g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));g.computeVertexNormals();return g;
}
export function leafSprigGeometry(){
 const pos=[],colors=[],uv=[],idx=[],rnd=randomStream(9384);
 // Compact irregular bunch of individual pointed leaves with bent central veins.
 for(let k=0;k<34;k++){
  const phi=k*2.399963,cos=1-2*(k+.5)/34,s=Math.sqrt(1-cos*cos),normal=new THREE.Vector3(Math.cos(phi)*s,cos,Math.sin(phi)*s),center=normal.clone().multiplyScalar(.65+rnd()*.35);
  const axis=new THREE.Vector3().crossVectors(normal,Math.abs(normal.y)>.9?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0)).normalize(),side=new THREE.Vector3().crossVectors(normal,axis).normalize();const length=.20+rnd()*.27,width=.09+rnd()*.12,b=pos.length/3;
  const points=[center.clone().addScaledVector(axis,-length),center.clone().addScaledVector(side,width),center.clone().addScaledVector(axis,length),center.clone().addScaledVector(side,-width),center.clone().addScaledVector(normal,.045)];
  const tint=.65+rnd()*.37;for(let j=0;j<5;j++){pos.push(...points[j].toArray());uv.push(...[[0,.5],[.5,1],[1,.5],[.5,0],[.5,.5]][j]);colors.push(tint*(j===4?1.12:1),tint*(j===4?1.15:1),tint*.92);}
  idx.push(b,b+1,b+4,b+1,b+2,b+4,b+2,b+3,b+4,b+3,b,b+4);
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
export function broadleafGeometry(){
 const pos=[],idx=[],rnd=randomStream(684);
 for(let k=0;k<7;k++){const a=k*2.39996,d=new THREE.Vector3(Math.cos(a),0,Math.sin(a)),s=new THREE.Vector3(-d.z,0,d.x),len=.18+rnd()*.18,h=.22+rnd()*.24,b=pos.length/3;for(const q of [[0,0,0],[len*.45,h*.52,.055],[len,h,0],[len*.45,h*.52,-.055],[len*.48,h*.61,0]]){const v=d.clone().multiplyScalar(q[0]).addScaledVector(s,q[2]);pos.push(v.x,q[1],v.z);}idx.push(b,b+1,b+4,b+1,b+2,b+4,b+2,b+3,b+4,b+3,b,b+4);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
