const keyNames=['C','D','E','F','G','A','B','C'],melody=[0,0,4,4,5,5,4,-1,3,3,2,2,1,1,0,-1,4,4,3,3,2,2,1,-1,4,4,3,3,2,2,1,-1,0,0,4,4,5,5,4,-1,3,3,2,2,1,1,0]
const pianoWidth=2.88,keyW=pianoWidth/8
function keys(){
 let result=[]
 ;[0,2,4,5,7,9,11,12].forEach((note,i)=>result.push({x:(i-3.5)*keyW,y:.085,w:keyW-.014,h:2.35,black:false,note,i,press:0}))
 for(const i of [0,1,3,4,5])result.push({x:(i-3)*keyW,y:-.422,w:keyW*.61,h:1.42,black:true,note:result[i].note+1,i,press:0})
 return result
}
function initialize(){
 state={}
 if(isSoft()){newToy();return}
 if(mode===1)state={keys:keys(),index:0,demo:false,next:0}
 if(mode===3)state={dots:Array.from({length:36},(_,i)=>({x:(i%6-2.5)*.477,y:(Math.floor(i/6)-2.5)*.477,p:0,done:false})),popped:0,flip:0,offset:0}
 if(mode===5)state={slices:Array(24).fill(0),rolls:[],depth:0,tool:null,fade:0}
 if(mode===6){
  const sand=document.createElement('canvas')
  sand.width=132;sand.height=144
  state={sand,c:sand.getContext('2d'),map:new Uint8Array(132*144),time:0,acc:0,color:0,erase:false}
 }
 if(mode===7){
  state={holes:Array.from({length:9},(_,i)=>({x:(i%3-1)*.98,y:(Math.floor(i/3)-1)*.97+.2,end:0,up:0,hit:false})),hits:0,remaining:30,started:false,next:0}
  stats('30 秒 · 0 只')
 }
}
function playKey(k){
 let f=261.626*2**(k.note/12)
 note(f,f*.999,1.67,.19);note(f*2,f*2,.78,.063);note(f*3.004,f*3,.42,.02);note(1700,250,.046,.04,'noise')
 k.press=1;burst(k.x,-1.02,rainbow[k.i],5,'star',.65);buzz(7)
}
function playAt(p){
 let k=null
 for(const a of state.keys)if(Math.abs(p.x-a.x)<=a.w*.5+.009&&Math.abs(p.y-a.y)<a.h*.5+.05)k=a
 if(k&&p.key!==k)playKey(k)
 p.key=k
}
function piano(dt,gl){
 const s=state
 if(s.demo&&clock>=s.next){
  const n=melody[s.index++];if(n>=0)playKey(s.keys[n])
  if(s.index===melody.length){s.demo=false;updateBar()}
  s.next=clock+.34
 }
 const c=gl?bg:ctx
 shadow(c,0,1.44,1.68,.22)
 rect(c,-1.56,-1.44,3.12,2.94,.18,'#63409c')
 rect(c,-1.56,-1.52,3.12,2.93,.18,grad(c,-1.52,2.9,'#ebe0ff','#c191ff','#9863cf'))
 rect(c,-1.48,-1.15,2.96,2.463,.09,'#51326e')
 label(c,'✦   L U N A    P I A N O   ✦',0,-1.34,.105,'#8259b2')
 for(const k of s.keys){
  if(![...hands.values()].some(p=>p.key===k))k.press*=Math.exp(-dt*6)
  const x=k.x-k.w/2,y=k.y-k.h/2+.057*k.press,col=rainbow[k.i]
  if(!gl){
   rect(c,x,y+.066,k.w,k.h,.048,k.black?'#211a44':'#b393d9')
   rect(c,x,y,k.w,k.h,.048,k.black?grad(c,y,k.h,'#322455','#67538e','#36245c'):grad(c,y,k.h,'#e3dcf6','#fff','#fff7fc'))
  }
  const a=ctx
  if(k.press>.01){a.globalAlpha=k.press*.75;rect(a,x,y+(k.black?0:1.42),k.w,k.h-(k.black?0:1.42),.04,grad(a,y,k.h,col+'00',col));a.globalAlpha=1}
  if(!k.black){
   disk(a,k.x,y+k.h-.33,.139,.139,col);label(a,keyNames[k.i],k.x,y+k.h-.33,.139,'#4b315f')
  }
 }
}
function poke(p){
 if(state.flip)return
 for(const d of state.dots){
  if(d.done||dist(d.x-p.x,d.y-p.y)>.237)continue
  d.done=true;pop(.74+Math.random()*.64);burst(d.x,d.y,'#ffefff',3,'dot',.54)
  if(++state.popped===36){state.flip=.001;win()}
 }
}
function bubbles(dt,gl){
 const s=state
 if(s.flip){
  s.flip+=dt*1.85
  if(s.flip>=.5&&!s.swapped){s.swapped=true;s.popped=0;s.offset=(s.offset+1)%8;s.dots.forEach(d=>{d.done=false;d.p=0})}
  if(s.flip>=1){s.swapped=false;s.flip=0}
 }
 const c=gl?bg:ctx
 const f=Math.max(.015,Math.abs(Math.cos(Math.PI*s.flip)))
 c.save();c.scale(f,1)
 shadow(c,0,1.52,1.58,.14)
 rect(c,-1.53,-1.46,3.06,3.05,.28,'#8860cf')
 rect(c,-1.53,-1.53,3.06,3.05,.28,grad(c,-1.53,3.06,'#fff7fe','#d7c3ff'))
 for(let i=0;i<6;i++){
  const col=rainbow[(i+s.offset)%8],y=(i-2.5)*.477
  rect(c,-1.46,y-.239,2.92,.48,.11,grad(c,y-.24,.48,tint(col,.42),col,tint(col,-.13)))
  for(const d of s.dots.slice(i*6,i*6+6)){
   d.p+=((d.done?1:0)-d.p)*(1-Math.exp(-dt*27))
   disk(c,d.x,y,.213,.213,grad(c,y-.21,.42,tint(col,-.47),tint(col,-.14),tint(col,.66)))
   if(!gl&&d.p<.99)candy(c,d.x,y,.197*(1-d.p),.197*(1-d.p),col)
  }
 }
 c.restore()
}
function slice(p){
 const s=state,x=p.x,y=p.y
 if(Math.abs(x)>1.44||Math.abs(y)>1.55)return
 s.tool={x,y};s.fade=1
 const progress=clamp((y+1.27)/2.54,0,1)
 let cut=false
 for(let i=0;i<24;i++){
  const a=(i-11.5)*.1
  if(Math.abs(a-x)>.34||progress<=s.slices[i]+.004)continue
  s.slices[i]=progress;cut=true
  if(progress>.97)s.rolls.push({x:a,y:y+.04,vx:rand(-1.5,1.5),vy:rand(-2,-.55),a:0})
 }
 if(cut){
  if(!s.last||clock>s.last+.05){s.last=clock;note(3700,900,.125,.24,'noise');buzz(7)}
  burst(x,y,'#ffda9f',2,'dot',.47)
 }
 if(s.slices.every(y=>y>=.97)){
  win();s.depth++;s.slices.fill(0);tell('切开第 '+s.depth+' 层啦');burst(0,1.15,'#fff7ba',18)
 }
}
function soap(dt){
 const c=ctx,s=state,colors=['#ff97ab','#ffca7a','#80deca','#83cafa','#c89aff']
 const top=colors[s.depth%5],under=colors[(s.depth+1)%5]
 shadow(c,0,1.43,1.44,.29)
 rect(c,-1.24,-1.16,2.48,2.68,.27,tint(under,-.21))
 rect(c,-1.24,-1.32,2.48,2.68,.27,grad(c,-1.32,2.68,tint(under,.63),under))
 c.save();rect(c,-1.2,-1.29,2.4,2.58,.225,grad(c,-1.3,2.6,tint(top,.64),top,tint(top,-.095)));c.clip()
 star(c,0,-.21,.382,'#ffffff86',-.34,5);label(c,'L U N A',0,.35,.217,'#ffffffaa')
 for(let i=0;i<24;i++){
  const x=(i-12)*.1,y=-1.29+s.slices[i]*2.58
  line(c,[[x,-1.29],[x,1.29]],'#ffffff50',.009)
  if(s.slices[i]){
   c.fillStyle=grad(c,-1.29,2.58,tint(under,.42),under);c.fillRect(x-.002,-1.29,.105,y+1.29)
   line(c,[[x,-1.29],[x,y]],'#5b276323',.007)
  }
 }
 c.restore()
 for(let i=0;i<24;i++){
  const x=(i-12)*.1,y=-1.29+s.slices[i]*2.58
  if(s.slices[i]>0&&s.slices[i]<.97){
   let r=.05+.095*s.slices[i]
   rect(c,x,y-.012,.104,r*2,.022,grad(c,y,r*2,tint(top,-.2),tint(top,.67),top,tint(top,-.26)))
  }
 }
 for(const r of s.rolls){
  r.x+=r.vx*dt;r.y+=r.vy*dt;r.vy+=6*dt;r.a+=8*dt
  c.save();c.translate(r.x,r.y);c.rotate(r.a)
  rect(c,-.056,-.145,.112,.29,.035,grad(c,-.14,.29,top,tint(top,.6),top));c.restore()
 }
 s.rolls=s.rolls.filter(r=>r.y<H*.5+.3)
 if(s.tool&&s.fade>0){
  c.save();c.globalAlpha=s.fade;c.translate(s.tool.x,s.tool.y)
  rect(c,-.36,-.32,.72,.32,.045,grad(c,-.32,.32,'#887bda','#c4c0f4','#fff'))
  rect(c,-.42,-.43,.84,.18,.08,grad(c,-.43,.18,'#ffe797','#fe9c41'));c.restore()
  if(!hands.size)s.fade-=3*dt
 }
}
function sprinkle(p){
 const s=state,x=Math.floor((p.x+1.43)*132/2.86),y=Math.floor((p.y+1.56)*144/3.12)
 const r=s.erase?8:3
 for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
  if(i+x<0||i+x>=132||y+j<0||y+j>=144||i*i+j*j>r*r)continue
  const idx=(y+j)*132+x+i
  if(s.erase)s.map[idx]=0
  else if(!s.map[idx]&&Math.random()>.48)s.map[idx]=1+Math.floor(s.color/112)%8+(Math.random()<.18?8:0)
 }
 s.color+=4
 if(clock>s.time){note(s.erase?700:2300,860,.12,.06,'noise');s.time=clock+.086}
}
function sand(dt){
 const s=state,c=ctx
 s.acc+=dt*145
 while(s.acc>=1){
  s.acc--
  for(const p of hands.values())sprinkle(p)
  const m=s.map,reverse=Math.random()<.5
  for(let y=142;y>=0;y--)for(let j=0;j<132;j++){
   const x=reverse?131-j:j,i=y*132+x
   if(!m[i])continue
   let n=i+132
   if(m[n]){
    const a=Math.random()<.5?1:-1
    if(x+a>=0&&x+a<132&&!m[n+a])n+=a
    else if(x-a>=0&&x-a<132&&!m[n-a])n-=a
    else continue
   }
   m[n]=m[i];m[i]=0
  }
 }
 const data=s.c.createImageData(132,144)
 for(let i=0;i<s.map.length;i++){
  const v=s.map[i]
  if(!v)continue
  const rgb=parseInt(rainbow[(v-1)%8].slice(1),16),k=v>8?27:0
  data.data[4*i]=(rgb>>16)+k;data.data[4*i+1]=((rgb>>8)&255)+k;data.data[4*i+2]=(rgb&255)+k;data.data[4*i+3]=255
 }
 s.c.putImageData(data,0,0)
 rect(c,-1.49,-1.62,2.98,3.24,.18,grad(c,-1.62,3.24,'#fff3ff','#a590ef'))
 c.save();rect(c,-1.43,-1.56,2.86,3.12,.135,grad(c,-1.56,3.12,'#261f56','#6653ad'));c.clip()
 for(let i=0;i<23;i++)star(c,1.35*Math.sin(i*78),1.5*Math.cos(i*15),.019,'#fff9')
 if(!s.color)label(c,'在这里撒下第一把星沙',0,0,.132,'#eee5ff')
 c.imageSmoothingEnabled=false;c.drawImage(s.sand,-1.43,-1.56,2.86,3.12);c.restore()
}
function moleFace(c,x,y,r){
 c.save();c.translate(x,y);c.scale(r,r)
 for(let k of [-1,1])candy(c,.65*k,-.61,.291,.31,'#bb795d')
 candy(c,0,0,1,1.02,'#d59565')
 disk(c,0,.42,.58,.388,'#ffe6b5')
 for(let k of [-1,1]){
  disk(c,.377*k,-.07,.097,.153,'#402645');disk(c,.377*k-.023,-.131,.036,.045,'#fff')
  disk(c,.64*k,.244,.162,.103,'#ff9e8b')
 }
 disk(c,0,.17,.173,.119,'#683750');disk(c,-.05,.14,.052,.032,'#ffdecb')
 rect(c,-.149,.45,.299,.225,.044,'#fff');line(c,[[0,.45],[0,.675]],'#edb18f',.022);c.restore()
}
function whack(p){
 const s=state;if(s.remaining<=0)return
 s.started=true
 for(const h of s.holes){
  if(h.hit||h.up<.23||dist(h.x-p.x,h.y+.27-.53*h.up-p.y)>.47)continue
  s.hits++;h.hit=true;burst(h.x,h.y-.41,'#fff482',12);pop(.74+s.hits%5*.09);buzz(18)
 }
}
function moles(dt){
 const s=state,c=ctx
 if(s.started&&s.remaining>0){
  s.remaining=Math.max(0,s.remaining-dt)
  if(!s.remaining){win();tell('抓到 '+s.hits+' 只！点重玩再来一局',60000)}
  stats(Math.ceil(s.remaining)+' 秒 · '+s.hits+' 只')
 }
 if(!s.started)s.holes[4].end=clock+1
 else if(s.remaining&&s.next<clock){
  const free=s.holes.filter(q=>q.up<.1)
  if(free.length){
   const h=free[Math.floor(rand(0,free.length))]
   h.hit=false;h.end=clock+.63+s.remaining*.022
  }
  s.next=clock+.34+s.remaining*.011
 }
 shadow(c,0,1.46,1.66,.24)
 rect(c,-1.54,-1.427,3.08,2.99,.276,'#7755b5')
 rect(c,-1.54,-1.533,3.08,2.99,.276,grad(c,-1.533,3,'#ffdeeb','#c5a4fc','#ab89e9'))
 for(const h of s.holes){
  h.up+=((h.end>clock&&!h.hit&&s.remaining?1:0)-h.up)*(1-Math.exp(-dt*18))
  disk(c,h.x,h.y,.459,.222,'#f9ddff');disk(c,h.x,h.y-.027,.449,.217,grad(c,h.y-.23,.4,'#3b235f','#8660a9'))
  if(h.up>.005){
   c.save();c.beginPath();c.moveTo(h.x-.45,h.y-.8);c.lineTo(h.x+.45,h.y-.8);c.ellipse(h.x,h.y-.027,.448,.217,0,0,Math.PI);c.closePath();c.clip()
   moleFace(c,h.x,h.y+.57-.83*h.up,.368);c.restore()
  }
 }
}
