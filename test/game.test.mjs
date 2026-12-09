import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame} from '../app/game.mjs';
const move={axis:0,side:1,dir:1};
function fixture(){
 let now=10000,tick=()=>{},solve=false,locked=false;
 const game=createGame({now:()=>now,every:fn=>(tick=fn,1),stop:()=>{tick=()=>{}},scramble:()=>[move]});
 const events=[];
 for(const key of ['moves','seconds','status','ready','undo'])game.subscribe(key,()=>events.push(key));
 game.attach({animate:async()=>solve,locked:()=>locked,reset(){},view(){}});
 return {game,events,advance(ms){now+=ms;tick()},solve(){solve=true},lock(){locked=true}};
}
test('giro comum só notifica o contador; cada segundo só notifica o cronômetro',async()=>{
 const f=fixture(); await f.game.turn(move); f.events.length=0;
 await f.game.turn(move); assert.deepEqual(f.events,['moves']);
 f.events.length=0;f.advance(1250);f.advance(150);assert.deepEqual(f.events,['seconds']);
 assert.equal(f.game.read('moves'),2);assert.equal(f.game.read('seconds'),1);
});
test('embaralhar não conta jogadas, desfazer e reiniciar preservam as regras',async()=>{
 const f=fixture();await f.game.mix();assert.equal(f.game.read('moves'),0);
 await f.game.turn(move);assert.equal(f.game.read('undo'),true);f.solve();await f.game.undo();
 assert.equal(f.game.read('moves'),0);assert.equal(f.game.read('undo'),false);assert.equal(f.game.read('status'),'Cubo montado');
 f.game.reset();assert.equal(f.game.read('seconds'),0);
});
test('bloqueia comandos durante um gesto, mas aceita o encaixe do próprio gesto',async()=>{
 const f=fixture();f.lock();await f.game.turn(move);assert.equal(f.game.read('moves'),0);
 await f.game.turn(move,async()=>false);assert.equal(f.game.read('moves'),1);
});
