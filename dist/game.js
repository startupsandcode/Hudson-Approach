const $=id=>document.getElementById(id);
const icons={
clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
pause:'<path fill="currentColor" stroke="none" d="M6 4h4v16H6zM14 4h4v16h-4z"/>',
play:'<path fill="currentColor" d="M6 4l13 8-13 8Z"/>',
cup:'M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 3v5m-5 1h10',
volume:'M3 9h4l5-5v16l-5-5H3ZM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14',
muted:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6',
help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2.2c-1 1-2 1.1-2 3M12 17h.01',
layers:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
down:'M6 9l6 6 6-6',land:'M2 21h20M3 5l2 1 2 4 4 1-2-8 3 1 4 9 5 2q2 2-1 3L3 13Z',
focus:'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
plus:'M5 12h14M12 5v14',minus:'M5 12h14',close:'M5 5l14 14M5 19 19 5',
wind:'M3 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M5 16h9a3 3 0 1 1-3 3',
headset:'M3 12a9 9 0 1 1 18 0v6q0 4-7 4h-2M3 12h4v7H5q-2 0-2-3ZM21 12h-4v7h4',
list:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
jet:'<g transform="translate(12 12)scale(.75)"><path fill="currentColor" stroke="none" d="M0 -15Q2.2 -15 2.35 -9L2.5 -4 13 3 13 5.5 2.3 2.5 1.8 9 5.5 12.2 5.5 14 0 12.9 -5.5 14 -5.5 12.2 -1.8 9 -2.3 2.5 -13 5.5 -13 3 -2.5 -4 -2.35 -9Q-2.2 -15 0 -15"/></g>',
hdg:'M4 12 21 3l-8 18-2-8Z',alt:'M2 19 10 5l4 7 3-4 6 11ZM7 10l3 2 3-2',
spd:'M3 18a10 10 0 1 1 18 0ZM12 14l5-6M6 12l1 1M11 7v1',
route:'M4 17a3 3 0 1 1 0 6 3 3 0 1 1 0-6M19 2a3 3 0 1 1 0 6 3 3 0 1 1 0-6M7 20h10a4 4 0 1 0 0-8H7a3.5 3.5 0 1 1 0-7h9',
hold:'M5 6a8.6 8.6 0 1 1-1 11M5 1v6h6',radio:'M2 10v4M6 6v12M10 3v18M14 8v8M18 5v14M22 10v4',
expand:'M4 10V4h6M14 4h6v6M4 14v6h6M20 14v6h-6',check:'M4 12l5 5L20 6'
};
function icon(name){let d=icons[name];return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(d.startsWith('<')?d:'<path d="'+d+'"/>')+'</svg>'}
const fields=[['hdg','Heading',0,355,5,''],['alt','Altitude',1000,10000,1000,'ft'],['spd','Speed',140,300,10,'kt']];
for(let [key,name,min,max,step,unit] of fields){
 $('settings').insertAdjacentHTML('beforeend','<div class="setting"><div class="row"><label for="'+key+'"><i data-i="'+key+'"></i>'+name+'</label><output id="'+key+'Val" for="'+key+'"></output></div><div class="tune"><button id="'+key+'Down" aria-label="Decrease '+name+'"><i data-i="minus"></i></button><input type="range" id="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'"><button id="'+key+'Up" aria-label="Increase '+name+'"><i data-i="plus"></i></button></div></div>');
 $(key).oninput=e=>setCommand(key,+e.target.value,false);
 $(key).onchange=e=>setCommand(key,+e.target.value,true);
 for(let [suffix,d] of [['Down',-1],['Up',1]])$(key+suffix).onclick=()=>{let cur=key==='hdg'?+$(key).value:game.selected[key],v=(d>0?Math.floor(cur/step)+1:Math.ceil(cur/step)-1)*step;setCommand(key,key==='hdg'?norm(v):clamp(v,min,max),true)}
}
for(let el of document.querySelectorAll('[data-i]'))el.innerHTML=icon(el.dataset.i);
let game,rate=1,paused=false,logs=[],best={},lesson='',lastTime=0,sound=true,voice=false,audioCtx,toastTimer,callTimer;
try{best=JSON.parse(localStorage.hudsonScores||'{}');sound=localStorage.hudsonMute!=='yes';voice=localStorage.hudsonVoice==='yes'}catch{}
function armSound(){try{audioCtx ||= new AudioContext();if(audioCtx.state==='suspended')audioCtx.resume()}catch{}}
document.addEventListener('pointerdown',armSound);
function beep(freq=730,d=.08){
 if(!sound||!audioCtx)return;
 const osc=audioCtx.createOscillator(),gain=audioCtx.createGain(),t=audioCtx.currentTime;
 osc.frequency.value=freq;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.043,t+.009);gain.gain.exponentialRampToValueAtTime(.0001,t+d);osc.connect(gain).connect(audioCtx.destination);osc.start();osc.stop(t+d)
}
function say(id,msg){
 if(!voice||!sound||!('speechSynthesis'in window))return;
 let s=new SpeechSynthesisUtterance(msg+' '+(fleet[id.slice(0,3)]?.[0]||'')+' '+id.slice(3).split('').join(' '));s.lang='en-US';s.rate=1.12;s.volume=.8;
 speechSynthesis.cancel();speechSynthesis.speak(s)
}
function toast(msg,col=mint){
 clearTimeout(toastTimer);$('toast').textContent=msg;$('toast').style.color=col;$('toast').style.opacity=1;toastTimer=setTimeout(()=>$('toast').style.opacity=0,2900)
}
function log(id,msg,col=sky,t=game.t,speak=false){
 logs.unshift('<div class="message"><b style="color:'+col+'">'+id+'</b><time>'+timeStr(t*8)+'</time><p>'+msg+'</p></div>');logs.length=Math.min(60,logs.length);
 $('log').innerHTML=logs.slice(0,10).join('');$('log').scrollTop=0;if(speak)say(id,msg)
}
function readback(p,msg){
 clearTimeout(callTimer);callTimer=setTimeout(()=>{if(!game.over&&game.planes.includes(p)){log(p.id,msg,mint,game.t,true);beep()}},220)
}
function event(type,p,info){
 switch(type){
 case 'entry': log(p.id,p.type==='dep'?'Airborne. Request climb and MERIT departure.':'Checking in at '+p.a+' feet for JFK.');toast(p.id+' checked in',sky);beep();break;
 case 'warning':toast(p.id+' · '+info,amber);log('Radar',p.id+' and '+info.split(' · ')[1]+' may conflict. Change altitude or turn.',amber);beep(420,.25);break;
 case 'remind':toast(p.id+' · '+info,amber);log(p.id,info,amber);break;
 case 'fault':log('Alert',info+' · '+(p.id||p)+' · −100',red);toast(info+' · '+game.strikes+'/3 strikes',red);beep(195,.45);break;
 case 'final':log(p.id,'Established on final, runway 04L.',mint,game.t,true);beep(855);break;
 case 'complete':log('Tower',p.id+(p.type==='dep'?' handed off.':' landed safely.')+' +'+info,mint);toast(p.id+' · +'+info+' points');beep(1020,.19);$('score').classList.add('pop');setTimeout(()=>$('score').classList.remove('pop'),700);break;
 case 'win':case 'lose':endShift(type==='win');break;
 }
}
function start(l){
 $('modal').close();clearTimeout(callTimer);$('toast').style.opacity=0;logs=[];lesson='';game=new Shift(l,event);setPaused(false);setRate(1);resetView();
 $('levelNum').textContent='LEVEL '+pad(l+1);$('levelName').textContent=levels[l][0];$('weather').textContent=l>=4?'STORMS':'VFR';$('weather').style.color=l>=4?amber:mint;
 $('level').querySelector('.objective i').innerHTML=icon(l>=2?'check':'land');
 log('Approach',l===0?'JBU214, New York Approach. Expect runway 04L.':levels[l][1],sky);
 log(game.selected.id,'New York, JetBlue two fourteen, 5,000 feet, inbound for JFK.',mint);
 update();drawMap(game,performance.now());if(l>0)briefing()
}
function fmt(key,v){
 return key==='hdg'?pad(norm(Math.round(v/5)*5),3)+'°':Math.round(v).toLocaleString('en-US')
}
function setCommand(key,val,talk){
 let p=game.selected;if(!p||p.type==='auto'||p.mode==='final')return;
 p[key]=val;
 if(key==='hdg'){p.mode='vector';p.clear=false}
 if((p.alt>3000||p.spd>170)&&p.clear){p.clear=false;toast('Landing clearance canceled',amber)}
 if(talk)readback(p,({hdg:'Flying heading '+fmt(key,val)+'.',alt:'Maintain '+fmt(key,val)+' feet.',spd:'Speed '+val+' knots.'})[key]);
 update()
}
function select(p){game.selected=p;beep(650,.04);update()}
$('route').onclick=()=>{
 let p=game.selected;if(p.mode==='direct'){toast(p.type==='dep'?'Already routed to MERIT':'Already routed to JFK');return}game.route(p);readback(p,p.type==='dep'?'Direct MERIT.':'Direct JFK via the final approach fix.');update()
};
$('hold').onclick=()=>{
 let p=game.selected;if(p.mode==='hold'){p.mode='vector';p.hdg=p.h;readback(p,'Resuming present heading.')}
 else {game.hold(p);readback(p,'Entering a right-hand hold.')}update()
};
$('clear').onclick=()=>{
 let p=game.selected;
 if(p.type==='dep'){
  if(p.a<5999)return toast('Climb to 6,000 ft first',amber);
  if(dist(p,GATE)>90)return toast('Fly within 5 NM of MERIT',amber);
  game.complete(p)
 }else if(p.clear){p.clear=false;readback(p,'Landing clearance canceled.')}
 else if(p.alt>3000||p.spd>170){toast('Set 3,000 ft or lower and 170 kt or less',amber)}
 else if(p.mode!=='direct'){toast('Select Direct JFK first',amber)}
 else {p.clear=true;readback(p,'Cleared to land, runway zero four left.');toast('JFK 04L · Clearance sent')}
 update()
};
function tutorial(){
 let p=game.planes[0];
 if(game.over||game.level!==0||!p){$('coach').hidden=true;highlight(game.selected?.type==='dep'&&game.ready(game.selected)?'clear':'');return}
 $('coach').hidden=false;
 let k=game.selected!==p?-1:p.mode==='final'||p.clear?4:p.alt>3000?0:p.spd>170?1:p.mode!=='direct'?2:3;
 let key=k===0?k+'-'+p.alt:k;if(lesson===key)return;lesson=key;
 let [title,desc,target]=({
 '-1':['Select JBU214','Tap the <b>JBU214</b> aircraft on the radar or select it in the flight list.','traffic'],
 0:['Descend to 3,000 ft','Tap <b>−</b> on <b>Altitude</b> '+(p.alt===5000?'twice':p.alt===4000?'once more':(p.alt/1000-3)+' times')+' to descend.','altDown'],
 1:['Slow to 170 kt','Set <b>Speed</b> to 170 kt or less. The radar shows actual speed as the jet slows.','spdDown'],
 2:['Line up for JFK','Tap <b>Direct JFK</b> to steer to the approach fix at the far end of the runway guides.','route'],
 3:['Issue landing clearance','Tap <b>Clear to land</b>. The pilot will descend automatically on final approach.','clear'],
 4:['Watch the landing','JBU214 is cleared. Try <b>4×</b> at the top to speed up the approach.','']
 })[k];
 $('steps').innerHTML=Array.from({length:4},(_,i)=>'<span class="'+(i<=k?'done':'')+'"></span>').join('');
 $('hint').innerHTML='<h3>'+title+'</h3><p>'+desc+'</p>';highlight(target);
}
function highlight(id){
 let old=document.querySelector('.target');if(old&&old.id!==id)old.classList.remove('target');if(id)$(id).classList.add('target')
}
function put(el,txt){if(el.textContent!==txt)el.textContent=txt}
function update(){
 let p=game.selected,empty=!p,dep=p?.type==='dep',auto=p?.type==='auto',final=p?.mode==='final',disabled=empty||auto||final;
 put($('clock'),timeStr(game.t*8));put($('score'),game.score.toLocaleString('en-US'));
 put($('count'),game.done+' / '+(game.total===Infinity?'∞':game.total));
 put($('flightCount'),game.planes.length+' flight'+(game.planes.length===1?'':'s'));
 put($('callsign'),p?.id||'Standby');let tag=$('tag');tag.hidden=empty;put(tag,auto?'Overflight':dep?'Departure':final?'Final':p?.clear?'Cleared':'Arrival');
 tag.className=auto?'auto':dep?'dep':'';document.querySelector('.jet').className='jet '+tag.className;
 put($('company'),empty?'Awaiting next flight':fleet[p.id.slice(0,3)].join(' · '));
 for(let [key,name,min,max,step,unit] of fields){
  let el=$(key),v=empty?min:p[key];if(key==='hdg')v=norm(Math.round(v/5)*5);
  if(+el.value!==v)el.value=v;
  let val=empty?'...':fmt(key,v)+(unit?' <small>'+unit+'</small>':'');
  if($(key+'Val').innerHTML!==val)$(key+'Val').innerHTML=val;
  el.style.setProperty('--p',(clamp(v,min,max)-min)*100/(max-min)+'%');el.disabled=disabled;
  $(key+'Down').disabled=disabled||key!=='hdg'&&v<=min;$(key+'Up').disabled=disabled||key!=='hdg'&&v>=max;
 }
 for(let k of ['route','hold','clear'])$(k).disabled=disabled;
 $('route').classList.toggle('active',p?.mode==='direct');$('hold').classList.toggle('active',p?.mode==='hold');
 put($('route').lastElementChild,dep?'To MERIT':'Direct JFK');put($('hold').lastElementChild,p?.mode==='hold'?'Resume':'Hold');
 put($('clear').lastElementChild,dep?'Hand off':auto?'Monitoring':final?'On final':p?.clear?'Cancel landing':'Clear to land');
 let info=auto?'Center controls this flight. Select an arrival.':dep?'MERIT · '+(dist(p,GATE)/18).toFixed(1)+' NM · Climb to 6,000 ft':game.level>0?'JFK 04L · ≤ 3,000 ft · ≤ 170 kt':'';
 if(game.level>0&&p&&p.mode==='direct'&&!dep){
  let eta=Math.max(0,Math.round((dist(p,FIX)-16)/(.04*p.spd)));
  info='JFK 04L · Fix in ~'+eta+'s at 1×';
 }
 if(game.level>0&&final)info='JFK 04L · On final';
 if(game.level>0&&dep&&game.ready(p))info='MERIT · Ready for handoff';
 if(game.level>0)info+=(info?'  |  ':'')+game.strikes+'/3 strikes';
 put($('routeInfo'),info);tutorial()
}
function setPaused(state){
 paused=state;$('resume').hidden=!state;$('pause').classList.toggle('active',state);$('pause').innerHTML=icon(state?'play':'pause');$('pause').setAttribute('aria-label',state?'Resume':'Pause');$('pause').title=(state?'Resume':'Pause')+' (Space)'
}
function setRate(v){rate=v;for(let el of document.querySelectorAll('[data-rate]'))el.classList.toggle('on',+el.dataset.rate===v)}
$('pause').onclick=()=>setPaused(!paused);$('resume').onclick=()=>setPaused(false);
for(let el of document.querySelectorAll('[data-rate]'))el.onclick=()=>{setRate(+el.dataset.rate);setPaused(false)};
function soundIcon(){$('sound').innerHTML=icon(sound?'volume':'muted');$('sound').setAttribute('aria-label',sound?'Mute sound':'Enable sound')}
$('sound').onclick=()=>{sound=!sound;soundIcon();try{localStorage.hudsonMute=sound?'no':'yes'}catch{}if(!sound)window.speechSynthesis?.cancel();beep()};
function openModal(title,body,locked=false){
 put($('modalTitle'),title);$('contents').innerHTML=body;$('close').hidden=locked;if(!$('modal').open)$('modal').showModal();$('modal').scrollTop=0
}
function action(txt,fn,primary=true){
 let b=document.createElement('button');b.className=primary?'primary':'secondary';b.textContent=txt;b.onclick=fn;$('contents').append(b)
}
function closeModal(){$('modal').close()}
$('close').onclick=closeModal;
$('modal').oncancel=e=>{if($('close').hidden)e.preventDefault()};
$('modal').onclick=e=>{if(e.target===$('modal')&&!$('close').hidden){let r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal()}};
function choices(title,items,fn,locked=false){
 openModal(title,items.map(([n,head,txt,on])=>'<button class="choice '+(on?'current':'')+'"><b>'+n+'</b><div><strong>'+head+'</strong><small>'+txt+'</small></div>'+(on?'<i>'+icon('check')+'</i>':'')+'</button>').join(''),locked);
 document.querySelectorAll('.choice').forEach((b,i)=>b.onclick=()=>fn(i))
}
function shifts(){
 choices('Choose a shift',levels.map(([name,desc],i)=>[pad(i+1),name,desc+(best[i]?' Best '+best[i]+' pts.':''),game.level===i]),i=>{
 if(i===game.level&&!game.over){closeModal();return}
 if(!game.over&&game.t>5&&game.level!==0){openModal('Switch shifts?','<p class="prose">Current shift progress will be lost.</p>');action('Start '+levels[i][0],()=>start(i));action('Keep playing',closeModal,false)}
 else start(i)},game.over);
 if(!game.over)action('Restart this shift',()=>start(game.level),false)
}
$('level').onclick=shifts;$('skip').onclick=()=>start(1);
$('traffic').onclick=()=>{
 choices('Active traffic',game.planes.map(p=>[icon('jet'),p.id+' · '+(p.type==='auto'?'Overflight':p.type==='dep'?'MERIT':'JFK 04L'),Math.round(p.a).toLocaleString('en-US')+' ft · '+Math.round(p.s)+' kt · '+p.mode,p===game.selected]),i=>{select(game.planes[i]);closeModal()})
};
$('radio').onclick=()=>openModal('Radio log · 119.1 MHz',logs.join(''));
function briefing(){
 let l=game.level;
 openModal('Level '+pad(l+1)+' · '+levels[l][0],'<div class="prose"><p>'+levels[l][1]+'</p><p><b>Arrivals</b> need 3,000 ft or lower and 170 kt or less. Select Direct JFK and Clear to land. Allow 10 seconds at 1× between jets at the approach fix.</p>'+
 (l>=2?'<p><b>Departures</b> need at least 6,000 ft. Send them to MERIT and hand off within 5 NM.</p>':'')+
 (l>=4?'<p><b>Storms</b> move. Adjust heading to fly around the orange cells or hold until they pass.</p>':'')+
 '<p>Keep flights <b>3 NM apart or 1,000 ft apart</b>. Use Hold to create spacing. Three strikes end your shift. Pause anytime to issue commands.</p></div>',true);
 action('Start shift',closeModal);action('Choose another level',shifts,false)
}
function help(){
 openModal('How to play','<div class="prose"><p><b>Radar</b> · Tap a jet or its label to select it. Green is selected, blue is other traffic, and amber marks departures or cautions. A red jet needs immediate attention. 050 210 means 5,000 ft at 210 kt.</p><p><b>Controls</b> · Set target heading, altitude and speed. Turns, climbs and braking take time. Changing heading overrides direct routes, holds and landing clearance.</p><p><b>Arrivals</b> · Set 3,000 ft or less and 170 kt or less. Tap Direct JFK, then Clear to land before the approach fix. Arrive too high, too fast or within 10 seconds at 1× of another approach and the pilot holds. Reissue both commands to retry.</p><p><b>Departures</b> · Climb to 6,000 ft or higher. Fly to MERIT and tap Hand off within 5 NM.</p><p><b>Separation</b> · Maintain 3 NM laterally or 1,000 ft vertically. Avoid storm cells. Leaving the sector from level 3 onward, a loss of separation or entering a storm costs 100 points and a strike. Prolonged violations can cost another strike after 15 seconds.</p><p><b>Score</b> · Each flight earns 200 points plus up to 100 for efficiency. Three strikes end the shift.</p><p><b>Shortcuts</b> · Space pauses. Press 1, 2 or 4 to change pace, N for the next jet, D for direct, H to hold and L for clearance or handoff. Drag to pan and use the wheel to zoom.</p><p>This fictional airspace is designed for play.</p></div>');
 if('speechSynthesis'in window)action(voice?'Turn off spoken readbacks':'Turn on spoken readbacks',()=>{voice=!voice;if(voice&&!sound)$('sound').click();try{localStorage.hudsonVoice=voice?'yes':'no'}catch{}if(voice)say('JBU214','New York approach, radio check.');else speechSynthesis.cancel();closeModal()},false);
 action('Choose a shift',shifts,false);action('Back to radar',closeModal)
}
$('help').onclick=help;
function endShift(win){
 let l=game.level;best[l]=Math.max(best[l]||0,game.score);try{localStorage.hudsonScores=JSON.stringify(best)}catch{}
 openModal(win?(l===0?'First landing complete':l===5?'Campaign complete':'Shift complete'):l===6?'Overtime complete':'Shift suspended','<b class="big">'+game.score.toLocaleString('en-US')+' pts</b><div class="prose"><p>'+game.done+' flight'+(game.done===1?'':'s')+' handled · '+game.strikes+' strikes · Best '+best[l]+'</p><p>'+(win?'Up next · '+levels[l+1][0]+'. '+levels[l+1][1]:'Three strikes ended the shift. Watch the amber warnings. You can pause and change altitude before traffic converges.')+'</p></div>',true);
 if(win)action('Continue to '+levels[l+1][0],()=>start(l+1));
 action('Replay shift',()=>start(l),!win);action('Choose a shift',shifts,false)
}
function resetView(){zoom=1;panX=panY=0;transform()}
function changeZoom(f){zoom=clamp(zoom*f,.75,2.5);transform()}
$('in').onclick=()=>changeZoom(1.25);$('out').onclick=()=>changeZoom(.8);$('fit').onclick=resetView;
function hit(x,y){let sorted=[...hot].sort((a,b)=>Math.hypot(x-a.x,y-a.y)-Math.hypot(x-b.x,y-b.y));return (sorted.find(a=>Math.hypot(x-a.x,y-a.y)<23)||sorted.find(a=>x>=a.u-6&&x<a.u+a.tw+6&&y>=a.v-6&&y<a.v+a.th+6))?.p}
let drag;
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.offsetX,e.offsetY,panX,panY,hit(e.offsetX,e.offsetY)]};
canvas.onpointermove=e=>{
 if(drag){let dx=e.offsetX-drag[0],dy=e.offsetY-drag[1];if(Math.hypot(dx,dy)>6){panX=clamp(drag[2]+dx,-w*.7,w*.7);panY=clamp(drag[3]+dy,-h*.7,h*.7);drag[4]=null;transform()}return}
 hover=hit(e.offsetX,e.offsetY);canvas.style.cursor=hover?'pointer':'crosshair'
};
canvas.onpointerup=()=>{if(drag?.[4]&&game.planes.includes(drag[4]))select(drag[4]);drag=null};
canvas.onpointercancel=()=>drag=null;canvas.onpointerleave=()=>hover=null;
canvas.onwheel=e=>{e.preventDefault();changeZoom(e.deltaY>0?.9:1.1)};
window.onkeydown=e=>{
 if($('modal').open||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
 let k=e.key.toLowerCase();if(k===' '){e.preventDefault();setPaused(!paused)}
 if(['1','2','4'].includes(k)){setRate(+k);setPaused(false)}
 if(k==='n'&&game.planes.length)select(game.planes[(game.planes.indexOf(game.selected)+1)%game.planes.length]);
 let id={l:'clear',d:'route',h:'hold','?':'help'}[k];if(id)$(id).click()
};
document.onvisibilitychange=()=>{if(document.hidden&&game.t>1&&!game.over&&!$('modal').open)setPaused(true)};
let lastDraw=0,lastUI=0;
function frame(now){
 let dt=Math.min(.45,(now-lastTime)/1000)*rate;lastTime=now;
 if(!paused&&!$('modal').open&&!document.hidden){while(dt>0){let step=Math.min(dt,.04);game.tick(step);dt-=step}}
 if(now-lastUI>100){update();lastUI=now}
 if(now-lastDraw>30&&(!$('modal').open||!cacheKey)){drawMap(game,now);lastDraw=now}
 requestAnimationFrame(frame)
}
resize();new ResizeObserver(resize).observe(scope);soundIcon();start(0);requestAnimationFrame(frame)
