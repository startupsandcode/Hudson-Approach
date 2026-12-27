const fs=require('fs'),vm=require('vm');
vm.runInThisContext(fs.readFileSync('dist/sim.js','utf8'));
function fly(l,plan,details=false){
 let history=[],g=new Shift(l,(type,p,txt)=>{if(!['warning','remind'].includes(type))history.push([Math.floor(g.t),type,p?.id||p,txt].join(' '))});
 let n=0;
 for(let k=0;k<10000&&!g.over;k++){
  for(let p of [...g.planes]){
   if(p.type==='auto'||p.mode==='final')continue;
   if(!p.tested){
    p.tested=true;let [angle,delay,s]=plan[n++]||[0,0,170];
    p.go=g.t+delay;p.spd=s||170;
    if(angle===-1)g.hold(p);else if(angle)p.hdg=angle;
    p.alt=p.type==='dep'?6000:3000;
   }
   if(g.t>=p.go&&(p.mode!=='hold'||g.lockUntil<=g.t)&&p.mode!=='direct'&&p.mode!=='final'){g.route(p);p.clear=p.type!=='dep'}
   if(p.type==='dep'&&g.ready(p))g.complete(p);
  }
  g.tick(.04)
 }
 if(details)console.log(l,g.done,g.strikes,g.over,g.t.toFixed(1),history.join(', '));
 return g;
}
const assert=require('node:assert/strict');
// Each flight gets a heading (-1 holds), seconds before routing, and speed.
const plans=[[],[],[],
 [[140,12,170],[90,12,230],[-1,11,170],[220,13,160],[90,12,220],[0,6,160]],
 [[140,12,170],[90,12,230],[-1,11,170],[220,13,160],[90,12,220],[0,6,160],[0,12,150]],
 [[140,12,170],[90,12,230],[-1,6,150],[115,21,170],[90,12,220],[-1,0,140],[-1,10,160],[130,23,220],[0,0,170],[-1,10,160]]
];
for(let l=0;l<6;l++){
 const g=fly(l,plans[l],true);
 assert.equal(g.done,g.total);assert.equal(g.strikes,0);assert(g.over);assert(g.score>0);
}
for(let seconds=0;seconds<200;seconds+=.5){
 let g=new Shift(0,()=>{}),p=g.selected;
 while(g.t<seconds)g.tick(.05);
 p.spd=170;p.alt=3000;g.route(p);p.clear=true;
 while(g.t<seconds+100&&!g.over)g.tick(.05);
 assert.equal(g.done,1);assert(dist(p,JFK)<3)
}
console.log('400 delayed tutorial clearances passed.');
let g=new Shift(0,()=>{}),plane=g.selected;
g.route(plane);
while(g.t<28)g.tick(.04);
assert.equal(plane.mode,'hold');assert.equal(g.done,0);
g=new Shift(1,()=>{});
let [a,b]=g.planes;Object.assign(b,{x:a.x,y:a.y,h:a.h,hdg:a.h,a:a.a+1000,alt:a.alt+1000});
g.tick(.04);assert.equal(g.strikes,0);
b.a=b.alt=a.a;g.tick(.04);assert.equal(g.strikes,1);
g.tick(.04);assert.equal(g.strikes,1);
g.fault('second','storm',a);g.fault('third','edge',a);
assert(g.over);assert.equal(g.strikes,3);
console.log('Missed clearance, minimum separation, strike cooldown and shift suspension passed.');
