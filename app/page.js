'use client';
import {useCallback,useEffect,useRef,useState,useSyncExternalStore} from 'react';
import {FACES} from './model.mjs';
import {createGame} from './game.mjs';
import {sceneFor} from './scene.js';

function useField(game,field){
 const subscribe=useCallback(listener=>game.subscribe(field,listener),[game,field]);
 const read=useCallback(()=>game.read(field),[game,field]);
 return useSyncExternalStore(subscribe,read,read);
}
function Moves({game}){return <div><small>MOVIMENTOS</small><strong>{useField(game,'moves')}</strong></div>;}
function Clock({game}){
 const seconds=useField(game,'seconds');
 const time=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
 return <div><small>TEMPO</small><strong>{time}</strong></div>;
}
function GameStatus({game}){
 const status=useField(game,'status');
 return <div role="status" className={'message '+(status.startsWith('Cubo')?'solved':'')}><i/>{status}</div>;
}
function Undo({game}){
 const canUndo=useField(game,'undo');
 return <button title="Desfazer último giro" aria-label="Desfazer último giro" disabled={!canUndo} onClick={()=>game.undo()}>↶</button>;
}
const rotateFace=(game,f,reverse)=>game.turn({axis:f.axis,side:f.side,dir:(reverse?1:-1)*f.side});
function Buttons({game}){
 const ready=useField(game,'ready');
 return <>
 <div className="actions"><button className="mix" onClick={()=>game.mix()} disabled={!ready}>⤨ <span>Embaralhar</span></button><Undo game={game}/><button title="Reiniciar cubo" aria-label="Reiniciar cubo" disabled={!ready} onClick={()=>game.reset()}>↺</button></div>
 <div className="controls"><div className="controltitle">GIRAR UMA FACE <span>90°</span></div><div className="faces">{FACES.map(f=><div className="face" key={f.key} style={{'--dot':f.color}}><button disabled={!ready} onClick={()=>rotateFace(game,f,false)} aria-label={'Girar '+f.name+' no sentido horário'} title={f.name+' · '+f.key}><span/><b>{f.name}</b></button><button disabled={!ready} aria-label={'Girar '+f.name+' no sentido anti-horário'} title={'Giro inverso · Shift + '+f.key} onClick={()=>rotateFace(game,f,true)}>↶</button></div>)}</div></div>
 </>;
}
function Stage({game}){
 const host=useRef(null),[error,setError]=useState(false);
 useEffect(()=>{
  let view;
  try{view=sceneFor(host.current,(m,finish)=>game.turn(m,finish));game.attach(view);}catch(e){console.error(e);setError(true);}
  return()=>{game.detach();view?.close();};
 },[game]);
 return <section className="stage" aria-label="Área de jogo">
  <div className="stagehead"><span><i/> SIMULADOR 3D</span><button aria-label="Centralizar visão" title="Centralizar visão" onClick={()=>game.center()}>◎ <span>Centralizar</span></button></div>
  <div className="glow"/><div className="cube" ref={host}/>
  {error&&<p className="fallback" role="alert">O 3D não abriu. Tenta outro navegador ou ativa a aceleração gráfica.</p>}
  <div className="stagefoot"><span>↔ Arraste fora do cubo para mudar a vista</span><span>3 × 3 × 3</span></div>
 </section>;
}
export default function Page(){
 const [game]=useState(createGame),help=useRef(null);
 useEffect(()=>{
  const key=e=>{if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||help.current?.open||e.target?.matches?.('input,textarea,select'))return;
   const f=FACES.find(f=>f.key===e.key.toUpperCase());if(f){e.preventDefault();rotateFace(game,f,e.shiftKey);}};
  window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);
 },[game]);
 return <main>
  <header><a className="brand" href="./"><span>◇</span> GIRO<i>.</i></a><span className="version">CUBO DIGITAL / 01</span><button className="help" onClick={()=>help.current.showModal()}>Como jogar <b>?</b></button></header>
  <div className="layout"><Stage game={game}/>
   <aside className="panel"><div className="eyebrow"><span/> CLÁSSICO 3 × 3</div><h1>Cubo <br/>mágico<i>.</i></h1><p className="intro">Embaralha, gira e monta de novo. Sem pressa.</p>
    <div className="stats"><Moves game={game}/><Clock game={game}/></div>
    <Buttons game={game}/><GameStatus game={game}/>
   </aside>
  </div>
  <footer><span>GIRO / UM CUBO, MUITAS COMBINAÇÕES.</span><span>Arraste uma peça e solte para encaixar a camada.</span></footer>
  <dialog ref={help}><div className="eyebrow"><span/> GUIA RÁPIDO</div><h2>Como jogar</h2><p><b>1. Embaralha.</b> O cubo começa montado. Usa Embaralhar pra criar um desafio.</p><p><b>2. Gira.</b> Arrasta uma peça para mover a camada em tempo real. Solta para encaixar. Também dá pra usar os botões das faces. O botão ↶ de cada face gira no sentido oposto.</p><p><b>3. Muda a vista.</b> Arrasta o fundo ao redor do cubo. No teclado, usa F, R, U, B, L, D; segura Shift pra inverter.</p><button className="mix" onClick={()=>help.current.close()}>Entendi</button></dialog>
 </main>;
}
