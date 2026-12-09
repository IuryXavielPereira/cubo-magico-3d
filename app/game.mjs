import {inverse, shuffle} from './model.mjs';

// Each React consumer subscribes to just one field. Animation and commands
// are intentionally not React state and cannot rerender the layout.
export function createGame({now=Date.now,every=setInterval,stop=clearInterval,scramble=shuffle}={}){
 const data={moves:0,seconds:0,ready:false,undo:false,status:'Cubo montado'};
 const byField=new Map();
 let view=null, busy=false, history=[], started=null, timer=null;
 function publish(field,value){
  if(Object.is(data[field],value))return;
  data[field]=value;byField.get(field)?.forEach(fn=>fn());
 }
 const refresh=()=>{if(started!==null)publish('seconds',Math.floor(Math.max(0,now()-started)/1000));};
 function stopClock(){if(timer!==null)stop(timer);timer=null;started=null;}
 function startClock(){if(started!==null)return;started=now()-data.seconds*1000;timer=every(refresh,200);}
 function publishMoves(){publish('moves',history.length);publish('undo',history.length>0);}
 const blocked=()=>!view||busy||view.locked();
 return {
  read(field){return data[field];},
  subscribe(field,fn){const set=byField.get(field)||new Set();byField.set(field,set);set.add(fn);return()=>set.delete(fn);},
  attach(next){view=next;publish('ready',true);},
  detach(){view=null;busy=false;stopClock();publish('ready',false);},
  async turn(move,finish){
   if(!view||busy||(!finish&&view.locked()))return;
   const current=view;busy=true;startClock();
   if(data.status!=='Em jogo')publish('status','Em jogo');
   try{
    const complete=await (finish?finish():current.animate(move));
    if(view!==current)return;
    history.push(move);publishMoves();
    if(complete){refresh();stopClock();publish('status','Cubo resolvido!');}
   }finally{if(view===current)busy=false;}
  },
  async mix(){
   if(blocked())return;
   const current=view;busy=true;stopClock();publish('seconds',0);current.reset();
   history=[];publishMoves();publish('status','Embaralhando…');
   try{
    for(const move of scramble()){if(view!==current)return;await current.animate(move,true);}
    if(view===current)publish('status','Embaralhado. Agora é contigo!');
   }finally{if(view===current)busy=false;}
  },
  async undo(){
   if(blocked()||!history.length)return;
   const current=view;busy=true;
   try{
    const complete=await current.animate(inverse(history.at(-1)));
    if(view!==current)return;
    history.pop();publishMoves();
    if(complete){refresh();stopClock();publish('status','Cubo montado');}
   }finally{if(view===current)busy=false;}
  },
  reset(){if(blocked())return;view.reset();stopClock();history=[];publishMoves();publish('seconds',0);publish('status','Cubo montado');},
  center(){if(view&&!view.locked())view.view();}
 };
}
