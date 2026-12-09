'use client';
import {useEffect,useRef,useState} from 'react';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {FACES,model,turn,inverse,shuffle,solved,notation} from './model.mjs';

function sceneFor(host,onMove){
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
 const axis=i=>new T.Vector3().setComponent(i,1), zaxis=axis(2), pieces=[], stickers=[];
 let cells=model(), active=null, frame, a=.66,b=.49,radius=8.6, pointer=null;
 for(const c of cells){
  const group=new T.Group(); group.add(new T.Mesh(body,dark));root.add(group);pieces.push(group);
  for(const s of c.stickers){const mesh=new T.Mesh(tile,mats[s.key]);mesh.userData={id:c.id,key:s.key};group.add(mesh);stickers.push(mesh);}
 }
 const sync=()=>{for(const c of cells){const g=pieces[c.id];g.position.fromArray(c.p).multiplyScalar(1.025);g.rotation.set(0,0,0);
  c.stickers.forEach((s,i)=>{const n=new T.Vector3().fromArray(s.n), mesh=g.children[i+1];mesh.position.copy(n).multiplyScalar(.498);mesh.quaternion.setFromUnitVectors(zaxis,n);});}};
 const pose=()=>{camera.position.set(radius*Math.sin(a)*Math.cos(b),radius*Math.sin(b),radius*Math.cos(a)*Math.cos(b));camera.lookAt(0,0,0);camera.updateMatrixWorld();};
 const size=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;camera.aspect=w/h;radius=camera.aspect<1?8.6/Math.max(.76,camera.aspect):8.6;camera.updateProjectionMatrix();renderer.setSize(w,h);pose();};
 const ro=new ResizeObserver(size);ro.observe(host);sync();size();
 const ray=new T.Raycaster(), mouse=new T.Vector2(); const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const down=e=>{if(pointer||e.button!==0)return;const rc=canvas.getBoundingClientRect();
  mouse.set((e.clientX-rc.left)/rc.width*2-1,-(e.clientY-rc.top)/rc.height*2+1);ray.setFromCamera(mouse,camera);
  const hit=!active&&ray.intersectObjects(stickers,false)[0];
  pointer={id:e.pointerId,x:e.clientX,y:e.clientY,a,b,hit};canvas.setPointerCapture(e.pointerId);};
 const move=e=>{if(!pointer||pointer.id!==e.pointerId)return;
  if(!pointer.hit){a=pointer.a-(e.clientX-pointer.x)*.009;b=T.MathUtils.clamp(pointer.b+(e.clientY-pointer.y)*.008,-1.45,1.45);pose();}};
 const end=e=>{if(!pointer||pointer.id!==e.pointerId)return;const p=pointer;pointer=null;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;if(e.type==='pointercancel'||!p.hit||Math.hypot(dx,dy)<13||active)return;
  const {id,key}=p.hit.object.userData, c=cells[id], s=c.stickers.find(t=>t.key===key);
  const n=new T.Vector3().fromArray(s.n), point=p.hit.point, start=point.clone().project(camera), rc=canvas.getBoundingClientRect();
  let winner=null, score=-1;
  for(let i=0;i<3;i++){if(s.n[i])continue;for(const dir of [-1,1]){
   const projected=point.clone().addScaledVector(axis(i).cross(n),dir*.25).project(camera);
   const u=(projected.x-start.x)*rc.width,v=-(projected.y-start.y)*rc.height;
   const d=(u*dx+v*dy)/(Math.hypot(u,v)*Math.hypot(dx,dy)||1);
   if(d>score){score=d;winner={axis:i,side:c.p[i],dir};}
  }}if(winner&&score>.5)onMove(winner);};
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
 function draw(now){if(active){const q=active;const t=Math.min(1,(now-q.start)/q.ms), k=t*t*(3-2*t);q.pivot.rotation[['x','y','z'][q.m.axis]]=q.m.dir*k*Math.PI/2;
  if(t===1){for(const g of [...q.pivot.children])root.add(g);root.remove(q.pivot);cells=turn(cells,q.m);sync();active=null;q.done(solved(cells));}}
  renderer.render(scene,camera);frame=requestAnimationFrame(draw);}
 frame=requestAnimationFrame(draw);
 return {animate(m,fast=false){return new Promise(done=>{const pivot=new T.Group();root.add(pivot);for(const c of cells)if(c.p[m.axis]===m.side)pivot.add(pieces[c.id]);active={m,pivot,start:performance.now(),ms:reduced.matches?1:fast?76:225,done};});},reset(){cells=model();sync();},view(){a=.66;b=.49;pose();},close(){cancelAnimationFrame(frame);ro.disconnect();if(active)active.done(false);renderer.dispose();body.dispose();tile.dispose();dark.dispose();Object.values(mats).forEach(m=>m.dispose());canvas.remove();}};
}

export default function Page(){
 const host=useRef(null),api=useRef(null),busy=useRef(false),history=useRef([]),mounted=useRef(false),help=useRef(null);
 const [ready,S]=useState(false),[working,W]=useState(false),[moves,M]=useState([]),[done,D]=useState(true),[error,E]=useState(false),[start,Start]=useState(0),[elapsed,Elapsed]=useState(0),[message,Msg]=useState('Cubo montado');
 async function run(m){if(!api.current||busy.current)return;busy.current=true;W(true);if(!start)Start(Date.now());
  history.current.push(m);const ok=await api.current.animate(m);if(!mounted.current)return;M([...history.current]);D(ok);Msg(ok?'Cubo resolvido!':'Giro '+notation(m));if(ok)Start(0);busy.current=false;W(false);}
 const latest=useRef(run);latest.current=run;
 useEffect(()=>{mounted.current=true;try{api.current=sceneFor(host.current,m=>latest.current(m));S(true);}catch(e){console.error(e);E(true);}
  return()=>{mounted.current=false;api.current?.close();api.current=null;};},[]);
 useEffect(()=>{if(!start)return;const id=setInterval(()=>Elapsed(Math.floor((Date.now()-start)/1000)),250);return()=>clearInterval(id);},[start]);
 const face=(f,reverse=false)=>run({axis:f.axis,side:f.side,dir:(reverse?1:-1)*f.side});
 useEffect(()=>{const key=e=>{if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||help.current?.open||e.target?.matches?.('input,textarea,select'))return;const f=FACES.find(f=>f.key===e.key.toUpperCase());if(f){e.preventDefault();face(f,e.shiftKey);}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);});
 async function mix(){if(!api.current||busy.current)return;busy.current=true;W(true);api.current.reset();history.current=[];M([]);D(false);Start(0);Elapsed(0);Msg('Embaralhando…');
  for(const m of shuffle()){if(!mounted.current)return;await api.current.animate(m,true);}if(!mounted.current)return;
  Msg('Embaralhado. Agora é contigo!');busy.current=false;W(false);}
 async function undo(){if(!api.current||busy.current||!history.current.length)return;busy.current=true;W(true);
  const ok=await api.current.animate(inverse(history.current.pop()));if(!mounted.current)return;M([...history.current]);D(ok);Msg(ok?'Cubo montado':'Giro desfeito');if(ok)Start(0);busy.current=false;W(false);}
 function reset(){if(!api.current||busy.current)return;api.current.reset();history.current=[];M([]);D(true);Start(0);Elapsed(0);Msg('Cubo montado');}
 const time=String(Math.floor(elapsed/60)).padStart(2,'0')+':'+String(elapsed%60).padStart(2,'0');
 return <main>
  <header><a className="brand" href="./"><span>◇</span> GIRO<i>.</i></a><span className="version">CUBO DIGITAL / 01</span><button className="help" onClick={()=>help.current.showModal()}>Como jogar <b>?</b></button></header>
  <div className="layout">
   <section className="stage" aria-label="Área de jogo">
    <div className="stagehead"><span><i/> SIMULADOR 3D</span><button aria-label="Centralizar visão" title="Centralizar visão" onClick={()=>api.current?.view()}>◎ <span>Centralizar</span></button></div>
    <div className="glow"/><div className="cube" ref={host}/>
    {error&&<p className="fallback" role="alert">O 3D não abriu. Tenta outro navegador ou ativa a aceleração gráfica.</p>}
    <div className="stagefoot"><span>↔ Arraste fora do cubo para mudar a vista</span><span>3 × 3 × 3</span></div>
   </section>
   <aside className="panel"><div className="eyebrow"><span/> CLÁSSICO 3 × 3</div><h1>Cubo <br/>mágico<i>.</i></h1><p className="intro">Embaralha, gira e monta de novo. Sem pressa.</p>
    <div className="stats"><div><small>MOVIMENTOS</small><strong>{moves.length}</strong></div><div><small>TEMPO</small><strong>{time}</strong></div></div>
    <div className="actions"><button className="mix" onClick={mix} disabled={!ready||working}>⤨ <span>Embaralhar</span></button><button title="Desfazer último giro" aria-label="Desfazer último giro" disabled={!moves.length||working} onClick={undo}>↶</button><button title="Reiniciar cubo" aria-label="Reiniciar cubo" disabled={!ready||working} onClick={reset}>↺</button></div>
    <div className="controls"><div className="controltitle">GIRAR UMA FACE <span>90°</span></div><div className="faces">{FACES.map(f=><div className="face" key={f.key} style={{'--dot':f.color}}><button disabled={!ready||working} onClick={()=>face(f)} aria-label={'Girar '+f.name+' no sentido horário'} title={f.name+' · '+f.key}><span/><b>{f.name}</b></button><button disabled={!ready||working} aria-label={'Girar '+f.name+' no sentido anti-horário'} title={'Giro inverso · Shift + '+f.key} onClick={()=>face(f,true)}>↶</button></div>)}</div></div>
    <div role="status" className={'message '+(done?'solved':'')}><i/>{message}</div>
   </aside>
  </div>
  <footer><span>GIRO / UM CUBO, MUITAS COMBINAÇÕES.</span><span>Arraste uma peça colorida para girar a camada.</span></footer>
  <dialog ref={help}><div className="eyebrow"><span/> GUIA RÁPIDO</div><h2>Como jogar</h2><p><b>1. Embaralha.</b> O cubo começa montado. Usa Embaralhar pra criar um desafio.</p><p><b>2. Gira.</b> Arrasta uma peça colorida na direção do giro ou usa os botões das faces. O botão ↶ de cada face gira no sentido oposto.</p><p><b>3. Muda a vista.</b> Arrasta o fundo ao redor do cubo. No teclado, usa F, R, U, B, L, D; segura Shift pra inverter.</p><button className="mix" onClick={()=>help.current.close()}>Entendi</button></dialog>
 </main>;
}
