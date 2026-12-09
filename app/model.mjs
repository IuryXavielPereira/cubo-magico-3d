export const FACES=[
 {key:'F',name:'Frente',axis:2,side:1,color:'#19c983'},
 {key:'R',name:'Direita',axis:0,side:1,color:'#fa4e64'},
 {key:'U',name:'Cima',axis:1,side:1,color:'#f8f6ff'},
 {key:'B',name:'Trás',axis:2,side:-1,color:'#4d82ff'},
 {key:'L',name:'Esquerda',axis:0,side:-1,color:'#ff913e'},
 {key:'D',name:'Baixo',axis:1,side:-1,color:'#ffd852'}
];
export function model(){
 const parts=[];
 for(let x=-1;x<=1;x++) for(let y=-1;y<=1;y++) for(let z=-1;z<=1;z++){
  const p=[x,y,z];if(!p.some(Boolean))continue;
  parts.push({id:parts.length,p,stickers:FACES.filter(f=>p[f.axis]===f.side).map(f=>({key:f.key,n:p.map((_,i)=>i===f.axis?f.side:0)}))});
 }return parts;
}
export function rotate(v,a,d){
 const w=v.slice(), b=(a+1)%3,c=(a+2)%3; w[b]=-d*v[c]||0;w[c]=d*v[b]||0;return w;
}
export const inverse=m=>({...m,dir:-m.dir});
export function turn(parts,m){
 return parts.map(c=>c.p[m.axis]!==m.side?c:{...c,p:rotate(c.p,m.axis,m.dir),stickers:c.stickers.map(s=>({...s,n:rotate(s.n,m.axis,m.dir)}))});
}
export const solved=parts=>FACES.every(f=>parts.flatMap(c=>c.stickers).filter(s=>s.n[f.axis]===f.side).every(s=>s.key===f.key));
export function shuffle(n=22,random=Math.random){
 const a=[];while(a.length<n){const f=FACES[Math.floor(random()*6)];if(a.at(-1)?.axis===f.axis)continue;a.push({axis:f.axis,side:f.side,dir:random()<.5?-1:1});}return a;
}
export function notation(m){const f=FACES.find(f=>f.axis===m.axis&&f.side===m.side);return f?f.key+(m.dir===-f.side?'':"′"):({0:'M',1:'E',2:'S'})[m.axis]+(m.dir<0?"′":'');}
const QUARTER=Math.PI/2;
const OVERSHOOT=Math.PI/7;
export function dragAngle(distance,travel){
 const angle=distance/travel*QUARTER,magnitude=Math.abs(angle);
 // Linear through 90 degrees, then elastic resistance, never a hard stop.
 return magnitude<=QUARTER?angle:Math.sign(angle)*(QUARTER+OVERSHOOT*Math.tanh((magnitude-QUARTER)/OVERSHOOT));
}
export function settleDuration(from,to,reduced=false){
 const remaining=Math.abs(to-from);
 if(remaining<.004)return 0;
 return Math.min(reduced?130:300,(reduced?90:120)+120*Math.sqrt(remaining/QUARTER));
}
export function settleAngle(from,to,t){
 if(t<=0)return from;
 if(t>=1)return to;
 const k=t*t*(3-2*t);
 return from+(to-from)*k;
}
export function dragTurn(angle){return Math.abs(angle)>=.33?Math.sign(angle):0;}
