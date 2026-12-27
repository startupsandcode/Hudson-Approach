// The scope uses chart units, with 18 units to the nautical mile.
// One wall second represents eight game seconds at normal speed.
const JFK={x:568,y:326}, FIX={x:478,y:416}, GATE={x:855,y:122}, NM=18;
const levels=[
 ['First Contact','Guide one jet to runway 04L.',1],
 ['The Sequence','Separate three arrivals on the same approach.',3],
 ['Outbound Rush','Climb departures and hand them off at MERIT.',5],
 ['Cross Traffic','Resolve converging routes and stagger six flights.',6],
 ['Storm Front','Steer around moving storm cells.',7],
 ['Rush Hour','Work both flows through a pair of storms.',10],
 ['Overtime','Endless traffic. Stay on shift as long as you can.',Infinity]
];
const fleet={JBU:['JetBlue','Airbus A320'],DAL:['Delta','Boeing 737'],UAL:['United','Boeing 757'],AAL:['American','Airbus A321'],SWA:['Southwest','Boeing 737'],BAW:['British Airways','Boeing 777'],ASA:['Alaska','Boeing 737'],AFR:['Air France','Airbus A350']};
const rad=Math.PI/180, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), norm=v=>(v%360+360)%360, delta=(a,b)=>norm(b-a+180)-180;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), bearing=(a,b)=>norm(Math.atan2(b.x-a.x,a.y-b.y)/rad);
const stepTo=(v,t,d)=>v+clamp(t-v,-d,d);
const pad=(v,n=2)=>String(Math.round(v)).padStart(n,'0');
const timeStr=t=>[14+Math.floor(t/3600),Math.floor(t/60)%60,Math.floor(t)%60].map(x=>pad(x%60)).join(':');
const calls=['JBU214','DAL482','UAL736','AAL128','SWA331','BAW176','ASA420','AFR008','DAL226','JBU530'];
const positions=[[277,395,79,5000,210],[786,226,248,6000,230],[383,104,169,7000,220],[816,488,285,5000,220],[205,203,135,5000,200],[340,542,56,6000,210],[660,91,194,7000,230],[179,329,97,6000,240]];
class Shift{
 constructor(l,event){
  this.level=l;this.event=event;this.t=0;this.planes=[];this.done=0;this.total=levels[l][2];this.score=0;this.strikes=0;this.spawned=0;this.next=0;this.cells=[];this.contacts={};this.over=false;this.lockUntil=0;
  if(l>=4)this.cells.push({x:377,y:345,r:44,vx:0.65,vy:2.1});
  if(l>=5)this.cells.push({x:691,y:195,r:43,vx:-1.15,vy:1.3});
  this.spawn();
  if(!l){
   this.add('DAL482',[395,169,113,8500,260],'auto');
   this.add('UAL736',[815,425,326,9500,250],'auto');
  }else{
   this.spawn();
   if(l>=2)this.spawn();
   if(l>=5)this.spawn();
  }
  this.selected=this.planes[0];this.next= l===1?20:18;
 }
 add(id,args,type='arr'){
  let [x,y,h,a,s]=args;
  let p={id,type,x,y,h,a,s,hdg:h,alt:a,spd:s,mode:'vector',trail:[],last:0,born:this.t,risk:false,clear:false};
  if(type!=='dep')for(let k=1;k<=9;k++)p.trail.push({x:x-k*9*Math.sin(h*rad),y:y+k*9*Math.cos(h*rad)});
  this.planes.push(p);return p;
 }
 spawn(){
  const i=this.spawned++,l=this.level,dep=l>=2&&i%3===1;
  let j=i;
  if(l===1)j=[0,2,1][i];
  if(l>=2)j=[0,1,2,1,4,3,6,5,7,0][i%10];
  if(l>=3&&i===2)j=4;
  let args=dep?[JFK.x+12,JFK.y-12,45,1500,180]:positions[j%8].slice();
  if(l>=3&&i===2)args=[363,145,175,5000,210];
  if(!dep&&i>0&&l>=2&&(l===6||this.planes.some(p=>dist(p,{x:args[0],y:args[1]})<100)||this.cells.some(c=>dist(c,{x:args[0],y:args[1]})<c.r+55))){
   let free=positions.filter(([x,y])=>this.planes.every(p=>dist(p,{x,y})>120)&&this.cells.every(c=>dist(c,{x,y})>c.r+85));
   if(free.length)args=free[l===6?Math.floor(Math.random()*free.length):0].slice();
   if(l===6)args[3]=[4000,5000,6000,7000][Math.floor(Math.random()*4)]
  }
  let p=this.add(i<10?calls[i]:calls[i%10].slice(0,3)+pad(i,3),args,dep?'dep':'arr');
  if(this.t>0){this.event('entry',p);if(!this.selected||this.selected.type==='auto')this.selected=p}
 }
 target(p){return p.type==='dep'?GATE:p.mode==='final'?JFK:FIX}
 ready(p){return p.type==='dep'?p.a>=5999&&dist(p,GATE)<=90:p.a<=3001&&p.s<=170.1&&p.mode==='direct'}
 route(p){
  p.mode='direct';p.routeTime=this.t;p.hdg=bearing(p,this.target(p));p.clear=false;
 }
 hold(p){
  p.mode='hold';p.clear=false;p.hdg=p.h;
 }
 fault(key,reason,aircraft){
  if(this.over||this.t<(this.contacts[key]||0))return;
  this.contacts[key]=this.t+15;this.strikes++;this.score=Math.max(0,this.score-100);this.event('fault',aircraft,reason);
  if(this.strikes>=3)this.finish(false);
 }
 finish(ok){if(this.over)return;this.over=true;this.event(ok?'win':'lose')}
 complete(p){
  let bonus=Math.max(0,Math.round(100-(this.t-p.born)));
  this.score+=200+bonus;this.done++;this.planes.splice(this.planes.indexOf(p),1);
  if(this.selected===p)this.selected=this.planes.find(q=>q.type!=='auto')||null;
  this.event('complete',p,200+bonus);
  if(this.done===this.total)this.finish(true);
  else if(!this.selected)this.next=this.t;
 }
 tick(dt){
  if(this.over)return;this.t+=dt;
  const l=this.level;
  if(this.spawned<this.total&&this.t>=this.next&&this.planes.length<(l>=5?5:4)){
   const dep=l>=2&&this.spawned%3===1;
   if(!dep||this.planes.every(p=>dist(p,JFK)>90||p.a>3100&&p.alt>=3000)){this.spawn();this.next=this.t+(l===6?Math.max(9,19-this.spawned/3):[0,26,22,18,17,15][l])}
  }
  for(let c of this.cells){
   c.x+=c.vx*dt;c.y+=c.vy*dt;
   if(c.y>510||c.y<145)c.vy*=-1;if(c.x<290||c.x>770)c.vx*=-1;
   if(dist(c,FIX)<109||dist(c,JFK)<110){c.vx=c.x<522?-Math.abs(c.vx):Math.abs(c.vx)}
  }
  for(let p of [...this.planes]){
   if(this.over)return;
   let dep=p.type==='dep',auto=p.type==='auto',target=this.target(p);
   if(p.mode==='direct'||p.mode==='final')p.hdg=bearing(p,target);
   if(p.mode==='hold')p.hdg=norm(p.h+16*dt);
   if(p.mode==='return'){
    p.hdg=bearing(p,{x:535,y:310});
    if(p.x>220&&p.x<810&&p.y>165&&p.y<475)this.hold(p)
   }
   const ds=dist(p,target);
   if(p.mode==='final'){p.alt=Math.min(p.alt,ds*22);p.spd=140}
   p.a=stepTo(p.a,p.alt,(p.mode==='final'?275:360)*dt);
   p.s=stepTo(p.s,p.spd,10*dt);
   let turn=p.mode==='direct'&&ds<50?48:26;
   p.h=norm(p.h+clamp(delta(p.h,p.hdg),-turn*dt,turn*dt));
   let move=p.s*NM*8/3600*dt;
   p.x+=Math.sin(p.h*rad)*move;p.y-=Math.cos(p.h*rad)*move;
   if(!p.trail.length||dist(p,p.trail[0])>8){p.trail.unshift({x:p.x,y:p.y});p.trail.length=Math.min(10,p.trail.length)}
   if(auto){if(p.x>985||p.y<0){p.x=p.id==='DAL482'?180:875;p.y=p.id==='DAL482'?95:570;p.trail=[]}continue}
   if(p.mode==='direct'&&ds<(dep?22:16)&&(dep||p.clear||this.t-p.routeTime>=5)){
    if(dep){this.hold(p);this.event('remind',p,'Orbiting MERIT. Climb to 6,000 ft and hand off.')}
    else if(p.clear&&this.ready(p)&&this.t>=this.lockUntil){
     p.mode='final';this.lockUntil=this.t+10;this.event('final',p);
    }else{
     this.hold(p);this.event('remind',p,this.t<this.lockUntil?'Runway busy. Holding at final.':'Holding at final. Select Direct JFK and issue landing clearance.')
    }
   }
   if(p.mode==='final'&&dist(p,JFK)<3){this.complete(p);continue}
   if((p.x<147||p.y<64||p.x>919||p.y>583)&&p.mode!=='return'&&p.mode!=='direct'){
    p.mode='return';this.event('remind',p,'Sector edge. Turning back to hold.');
    if(l>1)this.fault(p.id+'edge','Sector exit',p)
   }
   if(!l&&p.mode==='vector'&&p.x>384)this.hold(p);
   p.risk=false;p.warn=false;
   for(let [i,c] of this.cells.entries()){
    if(dist(c,p)<c.r){p.risk=true;this.fault(p.id+'cell'+i,'Storm penetration',p)}
    else if(dist(c,p)<c.r+30)p.warn=true;
   }
  }
  for(let i=0;i<this.planes.length;i++)for(let q of this.planes.slice(i+1)){
   let p=this.planes[i];if(p.type==='auto'||q.type==='auto'||this.over)continue;
   let space=dist(p,q),alt=Math.abs(p.a-q.a),key=p.id+q.id;
   if(space<54&&alt<999){
    p.risk=q.risk=true;this.fault(key,'Separation lost',p.id+' / '+q.id);
   }else if(alt<1500){
    let dx=q.x-p.x,dy=q.y-p.y,vx=.04*(q.s*Math.sin(q.h*rad)-p.s*Math.sin(p.h*rad)),vy=.04*(p.s*Math.cos(p.h*rad)-q.s*Math.cos(q.h*rad));
    let t=clamp(-(dx*vx+dy*vy)/(vx*vx+vy*vy||1),0,9);
    if(Math.hypot(dx+vx*t,dy+vy*t)<60){p.warn=q.warn=true;
     if(this.t>=(this.contacts[key+'warn']||0)){this.contacts[key+'warn']=this.t+12;this.event('warning',p,'Traffic nearby · '+q.id)}
    }
   }
  }
 }
}
