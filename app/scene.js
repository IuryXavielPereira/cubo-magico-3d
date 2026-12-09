import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {FACES,model,turn,solved,dragAngle,dragTurn,settleAngle,settleDuration} from './model.mjs';

export function sceneFor(host,onMove){
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(36,1,.1,70);
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor(0,0);
 renderer.domElement.setAttribute('aria-label','Cubo mágico interativo em 3D');
 host.append(renderer.domElement); const canvas=renderer.domElement;
 const root=new T.Group();scene.add(root);
 scene.add(new T.HemisphereLight(0xffffff,0x51446c,2.4));
 const light=new T.DirectionalLight(0xffffff,2.4);light.position.set(4,8,6);scene.add(light);
 const rim=new T.DirectionalLight(0x968cff,1.9);rim.position.set(-5,2,-4);scene.add(rim);
 const body=new RoundedBoxGeometry(.97,.97,.97,3,.082), tile=new RoundedBoxGeometry(.80,.80,.045,3,.08);
 const dark=new T.MeshStandardMaterial({color:0x212332,roughness:.43});
 const mats=Object.fromEntries(FACES.map(f=>[f.key,new T.MeshStandardMaterial({color:f.color,roughness:.35,emissive:f.color,emissiveIntensity:.12})]));
 const axis=i=>new T.Vector3().setComponent(i,1), zaxis=axis(2), pieces=[], hitboxes=[];
 let cells=model(), active=null, frame, a=.66,b=.49,radius=8.6, pointer=null;
 for(const c of cells){
  const group=new T.Group(); const mesh=new T.Mesh(body,dark);mesh.userData={id:c.id};group.add(mesh);root.add(group);pieces.push(group);hitboxes.push(mesh);
  for(const s of c.stickers){const mesh=new T.Mesh(tile,mats[s.key]);mesh.userData={id:c.id,key:s.key};group.add(mesh);hitboxes.push(mesh);}
 }
 const sync=()=>{for(const c of cells){const g=pieces[c.id];g.position.fromArray(c.p).multiplyScalar(1.025);g.rotation.set(0,0,0);
  c.stickers.forEach((s,i)=>{const n=new T.Vector3().fromArray(s.n), mesh=g.children[i+1];mesh.position.copy(n).multiplyScalar(.498);mesh.quaternion.setFromUnitVectors(zaxis,n);});}};
 const pose=()=>{camera.position.set(radius*Math.sin(a)*Math.cos(b),radius*Math.sin(b),radius*Math.cos(a)*Math.cos(b));camera.lookAt(0,0,0);camera.updateMatrixWorld();};
 const size=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;camera.aspect=w/h;radius=camera.aspect<1?8.6/Math.max(.76,camera.aspect):8.6;camera.updateProjectionMatrix();renderer.setSize(w,h);pose();};
 const ro=new ResizeObserver(size);ro.observe(host);sync();size();
 const ray=new T.Raycaster(), mouse=new T.Vector2(), quarter=Math.PI/2;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const pivotFor=m=>{const pivot=new T.Group();root.add(pivot);
  for(const c of cells)if(c.p[m.axis]===m.side)pivot.add(pieces[c.id]);return pivot;};
 const setAngle=(pivot,i,angle)=>{pivot.rotation[['x','y','z'][i]]=angle;};
 function settle(pivot,m,from,target,apply,duration){
  return new Promise(done=>{active={pivot,m,from,target,apply,ms:duration,done,start:null};});
 }
 const down=e=>{
  if(pointer||active||e.button!==0||!e.isPrimary)return;
  const rc=canvas.getBoundingClientRect();
  mouse.set((e.clientX-rc.left)/rc.width*2-1,-(e.clientY-rc.top)/rc.height*2+1);
  scene.updateMatrixWorld(true);ray.setFromCamera(mouse,camera);
  const hit=ray.intersectObjects(hitboxes,false)[0];
  const c=hit&&cells[hit.object.userData.id];
  const p={id:e.pointerId,x:e.clientX,y:e.clientY,a,b,mode:hit?'layer':'orbit',options:[]};
  if(hit&&c){
   const normal=hit.object.userData.key
    ?new T.Vector3().fromArray(c.stickers.find(s=>s.key===hit.object.userData.key).n)
    :hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
   const faceAxis=[0,1,2].sort((i,j)=>Math.abs(normal.getComponent(j))-Math.abs(normal.getComponent(i)))[0];
   const n=axis(faceAxis).multiplyScalar(Math.sign(normal.getComponent(faceAxis)));
   const screen=hit.point.clone().project(camera);
   for(let i=0;i<3;i++){if(i===faceAxis)continue;
    const along=hit.point.clone().addScaledVector(axis(i).cross(n),.30).project(camera);
    const x=(along.x-screen.x)*rc.width/2,y=-(along.y-screen.y)*rc.height/2,d=Math.hypot(x,y);
    if(d>1)p.options.push({axis:i,side:c.p[i],x:x/d,y:y/d,travel:Math.max(32,d*3.2)});
   }
  }
  pointer=p;canvas.dataset.gesture=p.mode;canvas.setPointerCapture(e.pointerId);
 };
 function preview(e){
  const p=pointer;if(!p||p.id!==e.pointerId)return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(p.mode==='orbit'){a=p.a-dx*.009;b=T.MathUtils.clamp(p.b+dy*.008,-1.45,1.45);pose();return;}
  if(!p.chosen&&Math.hypot(dx,dy)>=6){
   p.chosen=[...p.options].sort((u,v)=>Math.abs(dx*v.x+dy*v.y)-Math.abs(dx*u.x+dy*u.y))[0];
   if(p.chosen)p.pivot=pivotFor(p.chosen);
  }
  if(p.pivot){
   const opt=p.chosen;p.angle=dragAngle(dx*opt.x+dy*opt.y,opt.travel);setAngle(p.pivot,opt.axis,p.angle);
  }
 }
 function end(e){
  const p=pointer;if(!p||p.id!==e.pointerId)return;
  if(e.type==='pointerup')preview(e);
  pointer=null;delete canvas.dataset.gesture;
  if(!p.pivot)return;
  const dir=e.type==='pointerup'?dragTurn(p.angle):0;
  const m={axis:p.chosen.axis,side:p.chosen.side,dir};
  const target=dir*quarter;
  // Start at the exact pose currently on screen. The final pointer position
  // decides whether to turn, but must not jump the mesh before the next frame.
  const from=p.drawnAngle??0;
  setAngle(p.pivot,m.axis,from);
  const duration=settleDuration(from,target,reduced.matches);
  if(!dir){void settle(p.pivot,m,from,0,false,duration);return;}
  onMove(m,()=>settle(p.pivot,m,from,target,true,duration));
 }
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',preview);
 canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);canvas.addEventListener('lostpointercapture',end);
 function draw(now){
  if(active){const q=active;q.start??=now;
   const t=q.ms===0?1:T.MathUtils.clamp((now-q.start)/q.ms,0,1);
   setAngle(q.pivot,q.m.axis,settleAngle(q.from,q.target,t));
   if(t===1){
    for(const g of [...q.pivot.children])root.add(g);root.remove(q.pivot);
    if(q.apply)cells=turn(cells,q.m);sync();active=null;q.done(solved(cells));
   }
  }
  renderer.render(scene,camera);
  if(pointer?.pivot)pointer.drawnAngle=pointer.angle;
  frame=requestAnimationFrame(draw);
 }
 frame=requestAnimationFrame(draw);
 return {locked:()=>Boolean(pointer||active),
  animate(m,fast=false){return settle(pivotFor(m),m,0,m.dir*quarter,true,reduced.matches?1:fast?100:360);},
  reset(){cells=model();sync();},view(){a=.66;b=.49;pose();},
  close(){cancelAnimationFrame(frame);ro.disconnect();if(active)active.done(false);renderer.dispose();body.dispose();tile.dispose();dark.dispose();Object.values(mats).forEach(m=>m.dispose());canvas.remove();}
 };
}
