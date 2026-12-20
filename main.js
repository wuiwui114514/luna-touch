function icon(id){
 const el=document.createElement('canvas'),c=el.getContext('2d')
 el.width=el.height=168;c.setTransform(64,0,0,64,84,84)
 shadow(c,0,1,1.22,.18)
 if(id===0){
  for(let k of [-1,1]){
   candy(c,k*.44,-.57,.24,.66,'#ffa4ca',.28*k)
   disk(c,k*.45,-.6,.105,.422,'#ff79b4',.28*k)
  }
  candy(c,0,.254,.985,.8,'#ffafd0')
  for(let k of [-1,1]){
   disk(c,k*.339,.21,.089,.133,'#623354')
   disk(c,k*.339-.018,.156,.033,.036,'white')
   disk(c,k*.605,.408,.148,.086,'#ff719d')
  }
  line(c,[[-.1,.385],[0,.434],[.1,.385]],'#6e2d4c',.052);star(c,.58,-.413,.234,'#ffe27a',0,5)
 }else if(id===1){
  c.rotate(-.18);rect(c,-1.12,-.91,2.24,1.89,.24,'#6333a1');rect(c,-1.12,-1,2.24,1.81,.24,grad(c,-1,1.8,'#c6abff','#8353d1'))
  for(let i=0;i<5;i++)rect(c,-.965+i*.395,-.57,.348,1.24,.07,grad(c,-.57,1.24,'#d2c8ef','#fff'))
  for(let i of [0,1,3])rect(c,-.709+i*.395,-.59,.235,.8,.05,'#392959')
 }else if(id===2){
  candy(c,0,0,1.02,1.02,'#ffad68')
  line(c,[[.4,-.9],[-.04,-.32],[.24,-.13],[-.31,.21],[-.14,.431],[-.581,.828]],'#b73d51',.138)
  for(let i=0;i<8;i++)disk(c,.75*Math.sin(i),.743*Math.cos(i),.061,.131,rainbow[i],i)
 }else if(id===3){
  c.rotate(.12);rect(c,-1,-1,2,2,.32,'#c7aaff')
  for(let i=0;i<9;i++)candy(c,(i%3-1)*.619,(Math.floor(i/3)-1)*.619,.293,.293,rainbow[Math.floor(i/3)*2])
 }else if(id===4){
  candy(c,0,.34,1.12,.642,'#36cab6')
  candy(c,-.07,-.045,.832,.91,'#58edc8')
  for(let k of [-1,1])disk(c,k*.34,.1,.077,.113,'#326c85')
  star(c,.61,-.674,.419,'#ffdc60',.3);star(c,-.731,-.924,.211,'white')
 }else if(id===5){
  c.rotate(.28);rect(c,-.806,-1,1.612,2.14,.28,'#e26a86');rect(c,-.806,-1.144,1.612,2.06,.28,grad(c,-1.14,2,'#ffd0a0','#ff8590'))
  star(c,0,-.18,.575,'#fff1b4',0,5);candy(c,.734,.574,.374,.374,'#89dbff');candy(c,1,.093,.193,.193,'#9dbeff')
 }else if(id===6){
  rect(c,-.94,-1.16,1.88,2.32,.26,'#a979ed');rect(c,-.83,-1.05,1.66,2.09,.18,'#433684');c.clip()
  for(let i=0;i<5;i++)disk(c,(i%2-.5)*.7,.79+.25*i,1.53,.96,rainbow[i],i%2?.35:-.35)
  star(c,.16,-.61,.29,'#ffea9a')
 }else moleFace(c,0,.015,1.021)
 return el
}
const dock=[0,4,2,1]
function menu(){
 const grid=$('.grid'),nav=$('nav')
 nav.replaceChildren();grid.replaceChildren()
 function option(i){
  const b=document.createElement('button');b.append(icon(i),games[i][1])
  if(i===mode){b.className='active';b.setAttribute('aria-current','true')}
  b.onclick=()=>{unlock();closeMenu();start(i)}
  return b
 }
 games.forEach((_,i)=>grid.append(option(i)))
 const ids=dock.includes(mode)?dock:[...dock.slice(0,3),mode]
 for(const i of ids)nav.append(option(i))
 const all=document.createElement('button');all.id='all'
 all.innerHTML='<svg viewBox="0 0 24 24"><rect x="2" y="2" width="8" height="8" rx="2.5"/><rect x="14" y="2" width="8" height="8" rx="2.5"/><rect x="2" y="14" width="8" height="8" rx="2.5"/><rect x="14" y="14" width="8" height="8" rx="2.5"/></svg>全部 8'
 all.onclick=()=>{cancelTouches();paused=true;$('#overlay').hidden=false;$('#app').inert=true;$('#close').focus()}
 nav.append(all)
}
function closeMenu(){paused=false;$('#app').inert=false;$('#overlay').hidden=true}
$('#close').onclick=closeMenu
$('#overlay').onclick=e=>{if(e.target===$('#overlay'))closeMenu()}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()})
function updateBar(){
 const b=$('#action'),palette='<svg viewBox="0 0 24 24"><path d="M12 22A10 10 0 1 1 22 12Q22 16 17 16H15Q13 16 14 19T12 22Z"/><circle cx="7" cy="10" r="1"/><circle cx="12" cy="6.5" r="1"/><circle cx="17" cy="10" r="1"/></svg>'
 b.hidden=mode===7
 b.innerHTML=[palette+'换色',state.demo?'暂停示范':state.index&&state.index<melody.length?'继续示范':'♫ 小星星','换一颗','翻面',palette+'换色','换香型',state.erase?'彩沙笔':'橡皮擦',''][mode]
}
$('#action').onclick=()=>{
 unlock()
 if(mode===0||mode===4){
  skin=(skin+1)%colors.length
  toy.body=colors[skin]
  for(const b of toy.parts)if(b.color!=='#ff7ba8')b.color=toy.body
  glStart();burst(toy.x,toy.y,colors[skin],19)
 }else if(mode===1){state.demo=!state.demo;if(state.index===melody.length)state.index=0;state.next=clock}
 else if(mode===2){flavor=(flavor+1)%3;start(mode);burst(0,0,'#ffd671',17)}
 else if(mode===3){if(!state.flip)state.flip=.001}
 else if(mode===5){state.depth++;state.slices.fill(0);state.rolls=[];state.fade=0}
 else if(mode===6)state.erase=!state.erase
 updateBar();pop()
}
$('#reset').onclick=()=>{unlock();start(mode);pop()}
function toggle(el,value){el.classList.toggle('off',!value);el.setAttribute('aria-pressed',String(value))}
const snd=$('#sound'),vb=$('#vibe')
snd.onclick=()=>{enabled=!enabled;toggle(snd,enabled);if(enabled){unlock();note(640,820)}else if(audio)audio.suspend().catch(()=>{})}
vb.hidden=!navigator.vibrate;vb.onclick=()=>{haptic=!haptic;toggle(vb,haptic);buzz(25)}
toggle(snd,true);toggle(vb,true)
function resize(){
 const w=area.clientWidth,h=area.clientHeight
 if(!w||!h)return
 dpr=Math.min(window.devicePixelRatio||1,2)
 scale=Math.min(w/3.24,h/3.53,203)
 W=w/scale;H=h/scale
 for(const c of [bg,ctx]){
  c.canvas.width=Math.round(w*dpr);c.canvas.height=Math.round(h*dpr)
  c.setTransform(scale*dpr,0,0,scale*dpr,w/2*dpr,h/2*dpr)
 }
 resizeGL();backdrop()
}
function start(id){
 cancelTouches();mode=id;particles=[];stats('');$('#notice').style.opacity=0
 $('h1').textContent=games[id][0];$('#hint').textContent=games[id][2]
 skin=mode===4?3:0
 initialize();updateBar();menu();resize();glStart()
}
function input(p,first){
 if(isSoft()){
  if(first)grab(p)
  else if(mode===2)crack(p)
  if(!first&&clock-p.spark>.053){burst(p.x,p.y,'#fff0a5',1,'star',.32);p.spark=clock}
 }else if(mode===1)playAt(p)
 else if(mode===3)poke(p)
 else if(mode===5)slice(p)
 else if(mode===6)sprinkle(p)
 else if(first)whack(p)
}
function locationOf(e){
 const b=area.getBoundingClientRect()
 return {x:(e.clientX-b.left-b.width*.5)/scale,y:(e.clientY-b.top-b.height*.5)/scale}
}
function down(e){
 if(paused||hands.has(e.pointerId)||hands.size>=8||!scale||e.button>0)return
 unlock()
 const p={...locationOf(e),stamp:performance.now(),vx:0,vy:0,spark:clock}
 hands.set(e.pointerId,p)
 try{area.setPointerCapture(e.pointerId)}catch{}
 input(p,true)
}
function move(e){
 const p=hands.get(e.pointerId);if(!p)return
 const {x,y}=locationOf(e),dx=x-p.x,dy=y-p.y,now=performance.now(),dt=Math.max(.008,(now-p.stamp)/1000)
 if(!dx&&!dy)return
 p.vx=clamp(p.vx*.24+dx/dt*.76,-16,16);p.vy=clamp(p.vy*.24+dy/dt*.76,-16,16);p.stamp=now
 const n=Math.min(54,Math.ceil(dist(dx,dy)/.072)),ox=p.x,oy=p.y
 for(let i=1;i<=n;i++){p.x=ox+dx*i/n;p.y=oy+dy*i/n;input(p,false)}
}
function up(e){
 const p=hands.get(e.pointerId);if(!p)return
 if(e.type==='pointerup')move(e)
 hands.delete(e.pointerId)
 if(isSoft())letGo(p,e.type!=='pointerup')
}
function cancelTouches(){for(const key of hands.keys())up({pointerId:key,type:'cancel'})}
area.addEventListener('pointerdown',down)
window.addEventListener('pointermove',move)
for(const event of ['pointerup','pointercancel'])window.addEventListener(event,up)
area.addEventListener('lostpointercapture',up)
area.oncontextmenu=e=>e.preventDefault()
window.addEventListener('blur',cancelTouches)
document.addEventListener('visibilitychange',cancelTouches)
window.addEventListener('resize',resize)
if(window.ResizeObserver)new ResizeObserver(resize).observe(area)
// A GPU reset can invalidate all accelerated canvas surfaces together.
function repairCanvas(){
 if(![sky,ctx,bg].some(c=>c.isContextLost?.()))return
 function renew(c){
  const el=c.canvas.cloneNode(false)
  c.canvas.replaceWith(el)
  return el.getContext('2d',{willReadFrequently:true})
 }
 sky=renew(sky);bg=renew(bg);ctx=renew(ctx)
 if(mode===6){state.c=renew(state.c);state.sand=state.c.canvas}
 menu();resize()
}
let last=0
function frame(time){
 const elapsed=(time-last)*.001;last=time
 repairCanvas()
 if(paused||!W||document.hidden)return
 const dt=clamp(elapsed,0,.055)
 clock+=dt
 for(const c of [bg,ctx])c.clearRect(-W/2-.02,-H/2-.02,W+.04,H+.04)
 const gl=!!gpu&&!world.hidden
 if(isSoft()){
  const n=Math.max(1,Math.ceil(dt*120))
  for(let i=0;i<n;i++)stepSoft(dt/n)
  prepareSoft();drawSoft(gl)
 }else if(mode===1)piano(dt,gl)
 else if(mode===3)bubbles(dt,gl)
 else if(mode===5)soap(dt)
 else if(mode===6)sand(dt)
 else moles(Math.min(.3,elapsed))
 drawGL();sparks(dt)
}
function run(time){
 try{frame(time);requestAnimationFrame(run)}
 catch(e){console.error(e);$('#fail').hidden=false}
}
try{setupGL();start(0);requestAnimationFrame(run)}
catch(e){console.error(e);$('#fail').hidden=false}
