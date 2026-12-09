import test from 'node:test';import assert from 'node:assert/strict';
import {model,FACES,turn,inverse,shuffle,solved,rotate,dragAngle,dragTurn,settleAngle,settleDuration} from '../app/model.mjs';
test('26 cubies e nove adesivos de cada cor',()=>{const c=model();assert.equal(c.length,26);for(const f of FACES)assert.equal(c.flatMap(x=>x.stickers).filter(x=>x.key===f.key).length,9);assert.ok(solved(c));});
test('giros de face e da camada central: quatro giros ou giro inverso restauram o estado',()=>{for(let axis=0;axis<3;axis++)for(const side of [-1,0,1]){const orig=model(),m={axis,side,dir:1};let a=turn(orig,m);assert.equal(solved(a),false);assert.deepEqual(turn(a,inverse(m)),orig);for(let i=0;i<3;i++)a=turn(a,m);assert.deepEqual(a,orig);}});
test('embaralhar e reverter não perde peças ou adesivos',()=>{const orig=model(), moves=shuffle();const a=moves.reduce(turn,orig);assert.equal(new Set(a.map(c=>c.p.join())).size,26);assert.equal(solved(a),false);assert.deepEqual(moves.reverse().map(inverse).reduce(turn,a),orig);});
test('rotação em torno de Z segue regra da mão direita',()=>assert.deepEqual(rotate([1,0,0],2,1),[0,1,0]));
test('gesto curto volta, gesto firme encaixa e inverter arraste inverte o giro',()=>{
 assert.equal(dragTurn(dragAngle(6,60)),0);
 assert.equal(dragTurn(dragAngle(26,60)),1);
 assert.equal(dragTurn(dragAngle(-26,60)),-1);
 assert.ok(Math.abs(dragAngle(900,60))<Math.PI*.65);
});

test('arraste passa pelos 90 graus sem patamar e com a mesma resposta nos dois sentidos',()=>{
 const quarter=Math.PI/2;
 assert.equal(dragAngle(60,60),quarter);
 assert.ok(dragAngle(59,60)<quarter && dragAngle(61,60)>quarter);
 assert.ok(dragAngle(68,60)>dragAngle(64,60));
 assert.equal(dragAngle(-64,60),-dragAngle(64,60));
});
test('encaixe começa no ângulo desenhado e converge sem salto ou oscilação',()=>{
 const target=Math.PI/2;
 for(const from of [1.39,1.78,-1.39]){
  const to=from<0?-target:target;
  assert.equal(settleAngle(from,to,0),from);
  assert.equal(settleAngle(from,to,1),to);
  const values=[0,.01,.2,.5,.8,.99,1].map(t=>Math.abs(settleAngle(from,to,t)-to));
  assert.ok(values.every((v,i)=>i===0||v<=values[i-1]));
  assert.ok(settleDuration(from,to)>100);
 }
 assert.equal(settleDuration(target,target),0);
});
