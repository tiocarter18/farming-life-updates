import * as THREE from 'three';
export const CAMERA_SETTINGS={low:{label:'Baixa',pixel:0.85,shadow:0},medium:{label:'Média',pixel:1.2,shadow:1024},high:{label:'Alta',pixel:1.65,shadow:2048},ultra:{label:'Ultra',pixel:2,shadow:3072}};
export function canWalk(x,z,obstacles,r=.36){return Math.abs(x)<=207&&Math.abs(z)<=207&&!obstacles.some(o=>Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r);}
export function findSpawn(x,z,obstacles){if(canWalk(x,z,obstacles))return {x,z};for(let d=1;d<=32;d++)for(let i=0;i<24;i++){const a=i*Math.PI/12,nx=x+Math.sin(a)*d,nz=z+Math.cos(a)*d;if(canWalk(nx,nz,obstacles))return{x:nx,z:nz};}return {x:0,z:0};}
export function createWalker(getObstacles){
 const camera=new THREE.PerspectiveCamera(64,1,.065,1100),pos=new THREE.Vector3(),velocity=new THREE.Vector2(),direction=new THREE.Vector3();let yaw=0,pitch=0,height=0,vy=0,step=0,run=false,joyX=0,joyY=0,aimX=0,aimY=0;
 function spawn(x,z,angle){const p=findSpawn(x,z,getObstacles());pos.set(p.x,0,p.z);yaw=aimX=angle;pitch=aimY=0;height=vy=0;velocity.set(0,0);update(0,new Set(),false);}
 function look(dx,dy,sensitivity){aimX-=dx*.004*sensitivity;aimY=THREE.MathUtils.clamp(aimY-dy*.0035*sensitivity,-1.30,1.30);}
 function jump(){if(height<.001&&vy<=0)vy=4.8;}
 function update(dt,keys,blocked){
  const has=k=>keys.has(k),alpha=1-Math.exp(-dt*19);yaw+=(aimX-yaw)*(dt?alpha:1);pitch+=(aimY-pitch)*(dt?alpha:1);
  let x=blocked?0:joyX+(has('d')||has('arrowright')?1:0)-(has('a')||has('arrowleft')?1:0),f=blocked?0:-joyY+(has('w')||has('arrowup')?1:0)-(has('s')||has('arrowdown')?1:0);
  const l=Math.max(1,Math.hypot(x,f)),speed=(run||has('shift'))?7.1:3.6;x/=l;f/=l;
  const vx=(x*Math.cos(yaw)-f*Math.sin(yaw))*speed,vz=(-x*Math.sin(yaw)-f*Math.cos(yaw))*speed;
  velocity.lerp(new THREE.Vector2(vx,vz),1-Math.exp(-dt*13));const obs=getObstacles();
  const nx=pos.x+velocity.x*dt,nz=pos.z+velocity.y*dt;if(canWalk(nx,pos.z,obs))pos.x=nx;else velocity.x=0;if(canWalk(pos.x,nz,obs))pos.z=nz;else velocity.y=0;
  if(height>0||vy>0){vy-=9.81*dt;height=Math.max(0,height+vy*dt);if(height===0)vy=0;}
  step+=velocity.length()*dt*2.3;const bob=height===0?Math.sin(step)*Math.min(.055,velocity.length()*.009):0;
  camera.position.set(pos.x,1.73+height+bob,pos.z);direction.set(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));camera.lookAt(camera.position.clone().add(direction));
 }
 return {camera,pos,spawn,look,jump,update,setJoy(x,y){joyX=x;joyY=y;},setRun(v){run=v;},stop(){joyX=joyY=0;run=false;velocity.set(0,0);},get yaw(){return yaw;}};
}
