'use strict'
const $=q=>document.querySelector(q), area=$('main'), world=$('#world'),get2=id=>$(id).getContext('2d')
let bg=get2('#base'),ctx=get2('#fx'),sky=get2('#sky')
const games=[
 ['月光软糖兔','软糖兔','抓住耳朵拉一拉，松手把它弹出去'],
 ['星河钢琴','钢琴','滑过彩色琴键，双手也能合奏'],
 ['草莓脆皮球','脆皮球','边拖边敲碎糖壳，再揉一揉果冻'],
 ['彩虹泡泡板','泡泡板','顺着泡泡滑过去，全部戳完自动翻面'],
 ['星云史莱姆','史莱姆','双指拉开，揉出闪闪发光的星云'],
 ['蜜桃切切乐','切肥皂','从上往下划，削出一层层小卷'],
 ['极光流沙','流沙画','拖动手指撒下彩沙，堆一座小山'],
 ['月球打地鼠','打地鼠','点冒头的小家伙，看看 30 秒能抓几只']
]
const TAU=2*Math.PI,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),rand=(a,b)=>a+(b-a)*Math.random(),dist=Math.hypot
const rainbow=['#ff83a4','#ffae77','#ffe17c','#65e7c1','#76d8ff','#998bff','#e498ff','#ff8cce']
const colors=['#ffb6d5','#8ae9ff','#cfaaff','#88f5c7','#ffc68d']
let W=0,H=0,scale=1,dpr=1,mode=0,clock=0,skin=0,particles=[],state={},paused=false
const hands=new Map()
function disk(c,x,y,rx,ry,fill,angle=0){
 c.beginPath();c.ellipse(x,y,Math.max(.0001,rx),Math.max(.0001,ry),angle,0,TAU);c.fillStyle=fill;c.fill()
}
function rect(c,x,y,w,h,r,fill){
 c.beginPath()
 if(c.roundRect)c.roundRect(x,y,w,h,r)
 else {r=Math.min(r,w/2,h/2);c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r)}
 c.fillStyle=fill;c.fill()
}
function stops(g,arr){arr.forEach((a,i)=>g.addColorStop(i/(arr.length-1),a));return g}
const grad=(c,y,h,...arr)=>stops(c.createLinearGradient(0,y,0,y+h),arr)
const glow=(c,x,y,r,...arr)=>stops(c.createRadialGradient(x,y,0,x,y,r),arr)
function line(c,points,color,width){
 c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.lineJoin=c.lineCap='round';c.stroke()
}
function star(c,x,y,r,fill,rot=0,n=4){
 c.save();c.translate(x,y);c.rotate(rot);c.beginPath()
 for(let i=0;i<n;i++){
  const a=i*TAU/n,b=(i+1)*TAU/n
  if(!i)c.moveTo(r,0)
  c.quadraticCurveTo(Math.cos((a+b)/2)*r*.21,Math.sin((a+b)/2)*r*.21,Math.cos(b)*r,Math.sin(b)*r)
 }
 c.fillStyle=fill;c.fill();c.restore()
}
function tint(col,k){
 const a=parseInt(col.slice(1),16),v=n=>Math.round(k>0?n+(255-n)*k:n*(1+k))
 return 'rgb('+[v(a>>16),v((a>>8)&255),v(a&255)].join(',')+')'
}
function candy(c,x,y,rx,ry,col,ang=0){
 c.save();c.translate(x,y);c.rotate(ang);c.scale(rx,ry)
 disk(c,0,0,1,1,glow(c,-.22,-.45,1.52,tint(col,.77),col,tint(col,-.18),tint(col,.4)))
 disk(c,-.38,-.56,.22,.10,'#ffffffb8',-.55);c.restore()
}
function label(c,txt,x,y,size,col){
 c.font='bold '+size+'px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(txt,x,y)
}
function shadow(c,x,y,rx,ry,alpha=.24){
 c.save();c.translate(x,y);c.scale(rx,ry);c.globalAlpha*=alpha
 disk(c,0,0,1,1,glow(c,0,0,1,'#3e1c85','#492996aa','#53369500'));c.restore()
}
function backdrop(){
 const w=sky.canvas.clientWidth,h=sky.canvas.clientHeight
 sky.canvas.width=w*dpr;sky.canvas.height=h*dpr;sky.setTransform(dpr,0,0,dpr,0,0)
 const c=sky,s=Math.min(w/390,h/720),y=h*.52
 disk(c,w/2,y,w,h,glow(c,w/2,y,Math.max(w*.7,h*.48),'#fff0ff66','#d7baff32','#c6e0ff00'))
 let seed=451,random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 for(let i=0;i<w*h/2750;i++){
  const x=random()*w,y=random()*h*.87,r=(.45+random()*1.1)*s
  c.globalAlpha=.27+random()*.64
  if(y<h*.26&&x>w*.16&&x<w*.84)continue
  if(i%12)disk(c,x,y,r,r,'white')
  else star(c,x,y,4*r,'white')
 }
 c.globalAlpha=1
 for(const [x,y0,r] of [[.14,.27,10],[.87,.32,15],[.096,.56,9],[.82,.66,10],[.855,.106,5]]){
  disk(c,x*w,y0*h,r*2*s,r*2*s,glow(c,w*x,h*y0,r*2*s,'#ffdc8d99','#ffdc8d00'))
  star(c,x*w,y0*h,r*s,'#fff3be',.11)
 }
 for(const [x,y0,r] of [[.05,.38,38],[.95,.21,28]]){
  c.save();c.translate(w*x,y0*h);c.rotate(-.38)
  let R=r*s
  const ring=()=>{c.beginPath();c.ellipse(0,0,R*1.62,R*.32,0,0,TAU);c.strokeStyle='#ffdfefaa';c.lineWidth=R*.10;c.stroke()}
  ring();disk(c,0,0,R,R,grad(c,-R,2*R,'#ffdcfb','#e691ea','#9268e6'))
  c.beginPath();c.rect(-R*2,0,R*4,R);c.clip();ring();c.restore()
 }
 // Three parallax-like cloud ridges with a scalloped silhouette.
 for(let row=0;row<3;row++){
  const rise=h*(.64+.11*row),sz=s*(60+row*13)
  if(!sz)break
  c.beginPath();c.moveTo(0,h)
  for(let x=0;x<=w+sz;x+=sz*.78){
   const cy=rise+Math.sin(Math.PI*x/w)*sz*1.35+random()*sz*.48
   c.arc(x,cy,sz*(.68+random()*.32),Math.PI,TAU)
  }
  c.lineTo(w,h);c.closePath();c.fillStyle=grad(c,rise-sz*.93,sz*2.6,...[['#ffe3ff77','#c99cfb50'],['#ffdef7c0','#e0aff3af'],['#fff0ffcd','#ba9aef']][row]);c.fill()
 }
}
let audio,noise,enabled=true,haptic=true,lastBuzz=-1
function unlock(){
 if(!enabled)return
 try{
  if(!audio){
   audio=new (window.AudioContext||window.webkitAudioContext)()
   noise=audio.createBuffer(1,Math.floor(audio.sampleRate*.35),audio.sampleRate)
   let buf=noise.getChannelData(0);for(let i=0;i<buf.length;i++)buf[i]=rand(-1,1)
  }
  if(audio.state==='suspended')audio.resume().catch(()=>{})
 }catch{}
}
function note(hz,end=hz,d=.15,vol=.12,type='sine',delay=0){
 if(!enabled||!audio)return
 try{
  const t=audio.currentTime+delay,v=audio.createGain()
  let o
  if(type==='noise'){
   o=audio.createBufferSource();o.buffer=noise
   const filter=audio.createBiquadFilter();filter.type='bandpass';filter.Q.value=.8;filter.frequency.setValueAtTime(hz,t);filter.frequency.exponentialRampToValueAtTime(end,t+d)
   o.connect(filter);filter.connect(v)
  }else{
   o=audio.createOscillator();o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+d);o.connect(v)
  }
  v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(vol,t+.005);v.gain.exponentialRampToValueAtTime(.0001,t+d)
  v.connect(audio.destination);o.start(t);o.stop(t+d+.01)
 }catch{}
}
function buzz(ms=12){if(haptic&&clock-lastBuzz>.045){try{navigator.vibrate?.(ms)}catch{}lastBuzz=clock}}
function pop(k=1){note(420*k,125*k,.13,.2);note(870*k,250*k,.06,.05);buzz()}
function win(){[523,659,784,1047].forEach((f,i)=>note(f,f,.55,.1,'sine',i*.08));buzz(32)}
function burst(x,y,color='#ffec9d',n=7,kind='star',power=1){
 for(let i=0;i<n;i++){
  const a=rand(0,TAU),v=rand(.6,2)*power,life=rand(.35,.85)
  particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-.65,life,max:life,color:i%3?color:'#fff8f4',r:rand(.03,.092),kind,angle:a})
 }
 if(particles.length>150)particles.splice(0,particles.length-150)
}
function sparks(dt){
 for(const p of particles){
  p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*(p.kind==='star'?1.2:5);p.angle+=dt*4
  ctx.globalAlpha=clamp(p.life/p.max*2,0,1)
  if(p.kind==='star')star(ctx,p.x,p.y,p.r,p.color,p.angle)
  else if(p.kind==='chip'){
   ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);line(ctx,[[-p.r,p.r],[0,-p.r],[p.r,0],[-p.r,p.r]],p.color,.018)
   ctx.fillStyle=p.color;ctx.fill();ctx.restore()
  }else disk(ctx,p.x,p.y,p.r*.58,p.r*.58,p.color)
 }
 particles=particles.filter(p=>p.life>0);ctx.globalAlpha=1
}
let timer
function tell(msg,duration=1500){
 const n=$('#notice');n.textContent=msg;n.style.opacity=1;clearTimeout(timer);timer=setTimeout(()=>n.style.opacity=0,duration)
}
function stats(s){const el=$('#stats');el.hidden=!s;if(el.textContent!==s)el.textContent=s}
