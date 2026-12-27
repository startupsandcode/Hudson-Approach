const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),scope=document.getElementById('scope');
const mint='#58f8be',sky='#76d6ff',amber='#ffc370',red='#ff7864',tau=Math.PI*2;
let w,h,dpr,scale,cx,cy,mobile,zoom=1,panX=0,panY=0,hot=[],hover=null;
const jetPath=new Path2D('M0 -15Q2.2 -15 2.35 -9L2.5 -4 13 3 13 5.5 2.3 2.5 1.8 9 5.5 12.2 5.5 14 0 12.9 -5.5 14 -5.5 12.2 -1.8 9 -2.3 2.5 -13 5.5 -13 3 -2.5 -4 -2.35 -9Q-2.2 -15 0 -15');
function line(c,path,col,width=1,dash=[]){c.strokeStyle=col;c.lineWidth=width;c.setLineDash(dash);c.stroke(path);c.setLineDash([])}
function path(str){return new Path2D(str)}
function stroke(c,str,col,width,dash){line(c,path(str),col,width,dash)}
function circle(c,x,y,r,col,width=1,dash=[]){let p=new Path2D();p.arc(x,y,r,0,tau);line(c,p,col,width,dash)}
function dot(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function poly(c,str,col){c.fillStyle=col;c.fill(path(str))}
function chart(){
 const layer=document.createElement('canvas'),c=layer.getContext('2d');layer.width=3400;layer.height=2600;c.scale(2,2);c.translate(350,350);
 let seed=148593;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 c.fillStyle='#07182b';c.fillRect(-350,-350,1700,1300);
 // Draw the shoreline, harbor, barrier islands and tidal inlets as one chart mask.
 let land=new Path2D();
 const regions=[
 'M-360 -360H475 L396 -117 380 -76 357 -30 348 11 322 54 310 87 284 129 257 174 238 215 222 247 215 277 196 297 182 299 178 324 161 334 145 327 127 347 108 335 90 303 75 288 66 292 79 316 87 340 73 349 43 353 24 375 16 422 -24 456 -16 470 35 481 54 474 80 483 118 487 153 471 139 496 144 506 163 499 178 482 187 478 164 521 165 545 197 551 196 528 226 506 240 518 239 552 215 571 230 628 243 643 225 704 271 772 279 980H-360Z',
 'M39 415L46 383 71 363 102 356 121 365 150 344 181 349 186 369 203 391 202 407 187 414 179 434 139 446 126 462 94 474 51 461 24 460Z',
 'M232 277L234 254 250 221 267 185 283 161 298 127 353 36 369 25 384 32 372 63 360 77 354 96 345 106 345 117 326 151 307 175 301 197 280 218 273 247 252 271Z',
 'M396 12L397 38 372 91 358 108 358 127 344 148 374 150 388 141 402 140 428 125 448 120 465 134 483 121 471 109 503 99 519 79 531 85 544 66 537 51 569 37 576 10 613 -11 629 -23 633 -49 666 -60 674 -77 702 -77 740 -115 771 -107 789 -133 870 -156 988 -255 1175 -360H487L421 -82 392 -16Z',
 'M248 303L268 276 282 254 284 230 297 216 316 215 317 196 342 157 368 165 389 158 404 176 425 181 430 199 444 189 438 166 475 157 494 171 510 144 510 132 521 126 538 146 543 163 558 160 545 110 562 116 575 151 603 142 590 112 615 95 637 120 658 108 661 83 678 98 691 111 734 110 738 84 748 56 766 68 771 87 803 64 812 32 845 58 871 72 886 35 918 23 931 8 950 41 971 38 990 12 1024 7 1017 -11 1055 12 1110 -9 1160 6 1291 -35 1360 -36V250L1126 274 1044 292 1037 307 1011 289 974 313 953 300 937 311 925 303 906 322 877 317 866 344 838 325 823 343 806 342 792 326 781 350 770 351 755 332 735 354 732 372 715 377 708 334 693 343 683 375 664 369 654 357 633 379 621 369 607 389 601 353 578 343 567 354 553 348 535 355 520 337 501 339 476 324 471 339 489 350 478 363 453 356 442 345 435 359 447 371 428 382 403 362 393 384 409 404 395 410 379 395 362 405 343 414 330 427 309 431 284 422 275 401 248 396 228 378 217 354 227 340 221 323 237 311Z',
 'M370 445L412 417 458 410 494 395 532 390 557 372 580 385 578 395 542 399 456 427 393 440Z',
 'M606 403L628 391 694 388 731 383 733 394 660 399Z',
 'M742 392L750 381 777 380 812 362 863 365 894 352 902 359 843 380Z',
 'M921 358L943 337 1012 323 1226 282 1211 304 1020 339Z'
 ];
 for(let r of regions)land.addPath(path(r));
 for(let i=0;i<105;i++){
  let x=420+ rnd()*130,y=376+(rnd()-.5)*45-(x-480)*.23;
  if(i>55){x=605+rnd()*460;y=385-(x-605)*.16+(rnd()-.5)*28}
  let a=new Path2D();a.moveTo(x,y);for(let j=0;j<9;j++){let r=rnd()*7;a.lineTo(x+Math.cos(j*.78)*r*1.7,y+Math.sin(j*.78)*r)}a.closePath();land.addPath(a)
 }
 c.shadowColor='#22769c60';c.shadowBlur=13;line(c,land,'#315573',1.4);c.shadowBlur=0;
 c.fillStyle='#122a42';c.fill(land);c.save();c.clip(land);
 // Staggered street grids, clipped into districts with different orientations.
 function grid(x,y,b,a,step,bright){
  c.save();c.beginPath();c.rect(x,y,b+1,b+1);c.clip();c.translate(x+b/2,y+b/2);c.rotate(a*rad);
  let roads=new Path2D(),wide=new Path2D();
  for(let k=-b;k<b;k+=step){
   let d=rnd()<.16?wide:roads;d.moveTo(-b,k);d.lineTo(b,k);
   if(rnd()<.55){d.moveTo(k,-b);d.lineTo(k,b)}
   for(let n=-b;n<b;n+=step*2){
    if(rnd()<.2){c.fillStyle=rnd()<.65?'#09192d52':'#33628932';c.fillRect(n+1,k+1,step*2-1,step-1)}
    if(rnd()<.14){c.fillStyle=rnd()<.75?'#6eadd666':'#ffce883d';c.fillRect(n,k,.9,.9)}
   }
  }
  line(c,roads,bright?'#40769e87':'#3a62833e',.55);line(c,wide,'#436c8f62',.88);c.restore()
 }
 for(let x=-340;x<1360;x+=85)for(let y=-350;y<950;y+=85)grid(x,y,85,[-30,13,29,-11,-20,8,39,-5][Math.floor(rnd()*8)],3+rnd()*2.4,false);
 c.save();c.clip(path(regions[2]));grid(210,5,288,28,2.8,true);c.restore();
 for(let island of ['M277 152l29 -52 14 8 -29 52Z','M310 318l12 -19 21 9 -9 20Z','M409 237l48 1 16 17 -17 9 -53 -12Z','M542 186l11 -22 15 9 -4 22Z','M700 191l34 -30 24 17 -30 21Z','M137 381l-28 47 -18 -20 16 -28Z'])poly(c,island,'#0b323e');
 let major=[
 'M-18 456Q115 396 127 312T196 151L335 -150','M48 523L153 402 199 394 235 367 257 311 257 281 279 247 301 201 345 153 420 163 497 203 578 223 677 215 766 233 840 215 912 170 1074 127','M140 47L240 151 256 160 307 192 363 211 395 208 431 216 467 220 487 231 517 276 544 298 561 336','M266 452L285 382 283 353 308 312 351 266 398 235 441 209 481 204 506 186 559 194 677 186 739 168 885 181 1110 111','M209 360L254 388 295 409 348 394 370 379 407 347 453 326 483 314 537 308 598 291 691 294 747 283 788 314 914 288 1110 231','M234 311L291 310 344 292 392 285 447 298 496 299 556 308 630 321 730 310 931 270 1098 257','M211 260L239 218 260 166 315 73 335 32 370 -37','M247 274L290 196 322 157 353 82 382 34 440 7 467 -98','M58 331L107 265 214 267 261 287 337 354 363 395','M65 23L224 99 288 108 361 128 399 125 458 67 493 13 615 -135','M656 94L617 160 616 199 646 241 654 295 692 332 705 402','M824 41L813 105 761 159 755 212 738 252 750 325','M-40 210L33 238 87 225 155 178 202 181 260 226 290 235 310 212 335 191 362 187 381 196 430 286 440 337',
 'M21 510L25 411 62 219 69 142 12 11','M192 13L197 90 175 115 167 176 131 244 128 266 153 318 174 295 216 240 320 60','M362 12L463 78 518 76 601 9 706 -23','M310 164L343 201 348 257 388 303 450 362 464 410','M992 53L952 129 937 223 982 300','M211 315L251 347 310 355 405 289 479 252 571 251 660 225 735 234 834 286 989 280','M915 130L712 143 657 140 568 182 509 204 488 314 532 367'
 ];
 for(let d of major){stroke(c,d,'#0617297a',2.9);stroke(c,d,'#52799a84',1.15);stroke(c,d,'#8fb2c975',.55,[2,6])}
 for(let i=0;i<23000;i++){let x=rnd()*1320-150,y=rnd()*780-230;c.fillStyle=rnd()<.8?'#6fbae63b':'#ffcc7e40';c.fillRect(x,y,rnd()*1.25,.84)}
 c.restore();
 for(let d of ['M201 392L239 364','M211 249L246 249','M244 281L264 292','M266 245L289 258','M308 194L328 209','M324 158L353 170','M394 134L405 182','M463 133L478 172','M498 107L529 158','M498 340L513 400','M388 387L431 422','M290 124L309 135'])stroke(c,d,'#54809c88',1.5);
 for(let [x,y,a] of [[566,322,45],[412,181,21],[128,272,27]]){c.save();c.translate(x,y);c.rotate(a*rad);c.fillStyle='#091b30';c.fillRect(-19,-27,38,54);c.fillStyle='#53718d';for(let n of [-12,11])c.fillRect(n,-23,2,46);c.fillRect(-19,-15,38,2);c.fillRect(-19,10,38,2);c.restore()}
 return layer
}
const background=chart();
function resize(){
 w=scope.clientWidth;h=scope.clientHeight;dpr=Math.min(devicePixelRatio||1,2);mobile=w<650;
 canvas.width=w*dpr;canvas.height=h*dpr;transform()
}
function transform(){
 scale=Math.min(w/(mobile?830:962),h/(mobile?590:676))*zoom;
 cx=w*.555+panX;cy=h*(innerHeight<510?.415:mobile?.48:.445)+panY;
 let miles=scale>1.4?2:5;document.querySelector('#scale').textContent=miles+' NM';document.querySelector('#scale').style.setProperty('--len',miles*18*scale+'px');
 document.querySelector('#in').disabled=zoom>=2.5;document.querySelector('#out').disabled=zoom<=.75;
}
function point(x,y){return [cx+(x-JFK.x)*scale,cy+(y-JFK.y)*scale]}
function label(c,str,x,y,color,size=13,weight=400,align='center',mono=true){
 c.font=weight+' '+size+'px '+(mono?'Consolas,"Liberation Mono",monospace':'DM, sans-serif');c.fillStyle=color;c.textAlign=align;c.fillText(str,x,y)
}
const chartCache=document.createElement('canvas');
let cacheKey='';
document.fonts.ready.then(()=>cacheKey='');
function drawChart(game,c){
 const s=scale;c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle='#07182b';c.fillRect(0,0,w,h);
 let [x,y]=point(-350,-350);c.drawImage(background,x,y,s*1700,s*1300);
 const grad=c.createRadialGradient(cx,cy,0,cx,cy,Math.max(w,h)*.78);
 grad.addColorStop(0,'#01102413');grad.addColorStop(.65,'#020b1d32');grad.addColorStop(1,'#030c1cbf');c.fillStyle=grad;c.fillRect(0,0,w,h);
 c.save();c.translate(cx,cy);c.scale(s,s);
 for(let j=-14;j<=14;j++){
  stroke(c,'M'+(j*90)+' -960v1920M-1250 '+(j*90)+'h2500','#90bbe011',.7/s)
 }
 for(let i=0;i<12;i++){c.rotate(Math.PI/6);stroke(c,'M0 0v720','#7fcae02c',.85/s,[4/s,6/s])}
 for(let j=1;j<=7;j++){
  let r=j*90;circle(c,0,0,r,j%2?'#78bdd443':'#7bc8df64',.9/s);
  if(j%2===0)for(let t=0;t<120;t++){c.rotate(tau/120);stroke(c,'M0 '+r+'v-'+((t%5?3:7)/s),'#85bedf60',.85/s)}
 }
c.restore();
 c.save();c.shadowColor='#061322';c.shadowBlur=4;
 let cities=[['MANHATTAN',283,154,-61],['BROOKLYN',329,332,0],['QUEENS',490,254,0],['NASSAU',789,285,0],['STATEN ISLAND',114,415,0],['THE BRONX',443,55,0],['NEWARK',70,206,0],['LONG ISLAND SOUND',730,5,-13],['ATLANTIC OCEAN',738,552,0]];
 for(let [str,X,Y,a] of cities){if(mobile&&s<.72&&['THE BRONX','QUEENS','NEWARK','STATEN ISLAND'].includes(str))continue;
  c.save();c.translate(...point(X,Y));c.rotate(a*rad);c.letterSpacing=mobile?'1px':'2px';label(c,str,0,0,'#93b3cc9c',mobile?9:12,700,'center',false);c.restore()}
 c.restore();
 for(let j=1;j<=5;j++){if(s<.7&&j%2)continue;label(c,j*5+' NM',cx+j*90*s-2,cy-6,'#7ba0b9',mobile?9:11)}
 const fixes=[['DIXIE',219,496],['CAMRN',659,512],['LENDY',625,129],['ROBER',910,355],['SAX',136,146],['MERIT',855,122]];
 for(let [str,X,Y] of fixes){
  let [u,v]=point(X,Y),gate=str==='MERIT'&&game.level>=2;if(mobile&&s<.65&&!gate)continue;
  c.save();c.translate(u,v);stroke(c,'M0 -5L5 4H-5Z',gate?amber:'#83a9c6ab',1.3);label(c,str,0,19,gate?amber:'#90b0c6b8',gate?13:11);c.restore()
 }
}
function drawMap(game,now){
 let key=[w,h,dpr,cx,cy,scale,game.level].join(',');
 if(key!==cacheKey){
  chartCache.width=canvas.width;chartCache.height=canvas.height;
  drawChart(game,chartCache.getContext('2d'));cacheKey=key;
 }
 let c=ctx,s=scale;c.resetTransform();c.drawImage(chartCache,0,0);
 c.setTransform(dpr,0,0,dpr,0,0);c.save();c.translate(cx,cy);c.scale(s,s);
 c.save();c.rotate((game.t*.19-1.08)%tau);
 if(c.createConicGradient){let sweep=c.createConicGradient(-1,0,0);sweep.addColorStop(0,'#32f5c600');sweep.addColorStop(1/tau,'#3ce5c51a');sweep.addColorStop(1/tau+.001,'#3ce5c500');c.fillStyle=sweep;c.fillRect(-780,-780,1560,1560)}
 stroke(c,'M0 0h780','#69f2c941',1/s);c.restore();c.restore();
 if(game.level>=2){
  let [bx,by]=point(147,64);
  let bound=new Path2D();bound.rect(bx,by,772*s,519*s);
  line(c,bound,'#7eacca65',1,[10,7]);
 }
 for(let cell of game.cells){
  c.save();c.translate(...point(cell.x,cell.y));c.scale(cell.r*s,cell.r*s);
  for(let k=0;k<4;k++){c.fillStyle=['#f0ad3955','#e78c2088','#ff722488','#ee4734aa'][k];c.beginPath();
   for(let j=0;j<=64;j++){let a=j*tau/64,r=1-k*.2+Math.sin(8*a+game.t*.18)*.075+Math.cos(17*a)*.05;c.lineTo(r*Math.sin(a),r*Math.cos(a))}c.fill()}
  circle(c,0,0,1,'#ffbb5c',1/(cell.r*s),[.12,.1]);c.restore()
 }
 c.save();c.translate(cx,cy);c.rotate(rad*45);let length=127*s;
 c.fillStyle='#5af6b40f';c.beginPath();c.moveTo(-4,17);c.lineTo(-18,length);c.lineTo(18,length);c.lineTo(4,17);c.fill();
 stroke(c,'M-4 16L-18 '+length+'M4 16L18 '+length+'M0 12V'+length,'#77edc497',1.2,[5,5]);
 c.shadowColor=mint;c.shadowBlur=7;c.fillStyle='#b0ffe7';c.fillRect(-3,-26,6,44);c.shadowBlur=0;c.fillStyle='#19544e';c.fillRect(-1.65,-23,3.3,37);stroke(c,'M0 -22V14','#e0fff7',1,[3,2]);stroke(c,'M11 -18V14M-14 -11H18','#cbf1e7c7',2.2);
 c.restore();c.save();c.shadowColor='#071625';c.shadowBlur=5;label(c,'JFK',cx+28,cy+15,'#ecfaff',mobile?14:17,700,'left');if(!mobile||s>.75)label(c,'04L',cx+28,cy+30,'#86c7be',12,400,'left');c.restore();
 let p=game.selected;
 if(p&&p.type!=='auto'){
  let [u,v]=point(p.x,p.y);c.save();c.translate(u,v);
  if(p.mode==='hold'){
   let r=p.s*.04/(16*rad)*s;circle(c,Math.cos(p.h*rad)*r,Math.sin(p.h*rad)*r,r,'#69fcba9c',1.6,[5,5]);
  }else if(['direct','final'].includes(p.mode)){
   let t=game.target(p),[a,b]=point(t.x,t.y);stroke(c,'M0 0L'+(a-u)+' '+(b-v),mint,1.4,[5,6]);circle(c,a-u,b-v,5,mint,1.4)
  }else{c.rotate(rad*p.hdg);stroke(c,'M0 -23V-'+Math.max(53,s*p.s*.52),'#65ffd3b0',1.3,[6,5])}c.restore()
 }
 hot=[];let taken=[];
 for(let storm of game.cells){
  const [sx,sy]=point(storm.x,storm.y),r=storm.r*s;
  taken.push([sx-r,sy-r,r*2,r*2,17])
 }
 if(game.level>=2){let [gx,gy]=point(GATE.x,GATE.y);taken.push([gx-22,gy-6,44,27,6])}
 taken.push([cx-21,cy-25,mobile?82:93,mobile?55:70]);
 let all=[...game.planes].sort((a,b)=>(b===p)-(a===p));
 for(let q of all){let [u,v]=point(q.x,q.y);taken.push([u-16,v-16,32,32,20])}
 for(let q of all)drawPlane(c,q,p===q,taken,now);
}
function drawPlane(c,p,sel,taken,now){
 let [x,y]=point(p.x,p.y),color=p.risk?red:p.warn?amber:sel?mint:p.type==='dep'?amber:sky;
 for(let [i,t] of p.trail.entries()){c.globalAlpha=.8-i*.073;dot(c,...point(t.x,t.y),Math.max(.9,2.2-i*.12),color)}c.globalAlpha=1;
 let sz=mobile?12:15,tw=mobile?62:77,th=mobile?29:35,offset=mobile?21:34,options=[],left=p.x>720;
 function candidate(u,v,side,dy,penalty){
  let cost=penalty;
  if(u<4||u+tw>w-4||v<5||v+th>h-10)cost+=60;
  if(u<(mobile?225:295)&&v<(mobile?58:100))cost+=32;
  if(!mobile&&u<422&&v+th>h-196&&!document.getElementById('coach').hidden)cost+=25;
  for(let [a,b,d,e,weight] of taken)if(u+tw+5>a&&v+th+5>b&&u-5<a+d&&v-5<b+e)cost+=weight||8;
  options.push({u,v,cost,side,dy})
 }
 for(let dy of [-1,1]){
  for(let side of [left?-1:1,left?1:-1]){
   for(let reach of [0,34,65]){
    candidate(x+side*offset-(side<0?tw:0),y+(dy<0?-th:0)+dy*(offset*.64+reach),side,dy,reach/6);
   }
  }
  for(let reach of [0,35,70]){
   candidate(x-tw/2,y+(dy<0?-th:0)+dy*(30+reach),0,dy,3+reach/5);
  }
 }
 let {u,v,side,dy}=options.sort((a,b)=>a.cost-b.cost)[0];taken.push([u,v,tw,th,42]);
 let ax=!side?x:side<0?u+tw:u,ay=!side?(dy<0?v+th:v):v+th*.5;
 c.save();c.translate(x,y);
 if(sel||hover===p){dot(c,0,0,mobile?17:23,color+'19');circle(c,0,0,mobile?16:22,color+'cd',1.25);circle(c,0,0,(mobile?17:23)+3*Math.sin(now*.002)+3,color+'38',1)}
 c.save();c.rotate(rad*p.h);let k=(mobile?.74:1)*(sel?1.1:.94);c.scale(k,k);c.fillStyle=color;c.shadowColor=color;c.shadowBlur=sel?10:6;c.fill(jetPath);c.restore();c.restore();
 let a=Math.atan2(ay-y,ax-x),r=sel?(mobile?16:22):14;
 stroke(c,'M'+(x+Math.cos(a)*r)+' '+(y+Math.sin(a)*r)+'L'+ax+' '+ay,color+'bc',1.1);
 c.save();c.shadowBlur=5;c.shadowColor='#000a18';c.shadowOffsetY=1;
 c.fillStyle='#061524bc';c.beginPath();c.roundRect(u-3,v-3,tw+6,th+6,4);c.fill();
 let disp=pad(p.a/100,3)+(Math.abs(p.alt-p.a)>60?(p.a>p.alt?'↓':'↑'):' ')+' '+pad(p.s,3);
 label(c,p.id,u+3,v+sz-1,color,sz,700,'left');label(c,disp,u+3,v+th-3,sel?'#bafbe5':'#b3d8f2',sz-1,400,'left');if(p.warn||p.risk)label(c,p.risk?'DANGER':'CAUTION',u+1,v-6,color,12,700,'left');
 c.restore();hot.push({x,y,u,v,tw,th,p})
}
