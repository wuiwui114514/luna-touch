// Coordinates are in toy radii. Springs advance in small time steps even at low FPS.
let toy,flavor=0
const isSoft=()=>mode===0||mode===2||mode===4
const part=(x,y,z,w,h,d,color,angle=0)=>({x,y,z,w,h,d,color,angle})
function newToy(){
 const bunny=mode===0,slime=mode===4,body=mode===2?'#ff5689':colors[skin]
 const home=bunny?.31:0
 toy={home,x:0,y:home,vx:0,vy:0,wobble:0,wv:0,press:0,pv:0,tilt:0,ear:0,ev:0,grips:[],parts:[],cells:[],body,glints:[]}
 if(bunny){
  for(let k of [-1,1]){
   toy.parts.push(part(.411*k,-.99,-.1,.254,.673,.24,body,k*.23))
   toy.parts.push(part(.423*k,-1.07,.048,.137,.477,.121,'#ff7ba8',k*.23))
  }
 }
 toy.parts.push(part(0,0,0,1,bunny?.84:slime?.93:1,.91,body))
 if(bunny){
  for(let k of [-1,1])toy.parts.push(part(.568*k,.666,.42,.256,.201,.224,body,-.26*k))
  for(let k of [-1,1])toy.parts.push(part(.776*k,.27,.506,.173,.245,.186,body,k*.58))
 }
 for(let i=0;i<60;i++){
  let a=rand(0,TAU),d=Math.sqrt(Math.random())*.87
  toy.glints.push({x:d*Math.cos(a),y:d*Math.sin(a),r:rand(.012,.056),a})
 }
 if(mode===2){
  // Shared jagged edges keep individual pieces flush until they crack.
  const rings=[Array.from({length:14},()=>[0,0])]
  for(let j=1;j<=4;j++)rings.push(Array.from({length:14},(_,i)=>{
   let a=(i+.4*(j%2)+rand(-.18,.18))*TAU/14,r=j===4?1.022:j*.25+rand(-.06,.06)
   return [Math.cos(a)*r,Math.sin(a)*r]
  }))
  for(let j=0;j<4;j++)for(let i=0;i<14;i++){
   let k=(i+1)%14,q=[rings[j][i],rings[j][k],rings[j+1][k],rings[j+1][i]]
   const [x,y]=[0,1].map(ax=>q.reduce((sum,p)=>sum+p[ax]*.25,0))
   toy.cells.push({q,x,y,a:rand(0,TAU),col:rainbow[i%8]})
  }
 }
}
function grab(p){
 const t=toy,x=p.x-t.x,y=p.y-t.y
 const g={x:clamp(x,-.94,.94),y:clamp(y,mode===0?-1.55:-.9,.9),dx:0,dy:0,str:0,p}
 p.grip=g;t.grips.push(g)
 t.pv+=4;t.wv+=2.5
 if(mode!==2||!t.cells.length)pop(mode===4?.72:1)
 if(mode===2)crack(p)
}
function crack(p){
 const t=toy
 if(!t.cells.length)return
 const x=p.x-t.x,y=p.y-t.y
 if(dist(x,y)>1.17)return
 const close=t.cells.filter(f=>dist(x-f.x,y-f.y)<.315)
 if(!close.length)return
 t.cells=t.cells.filter(v=>!close.includes(v))
 if(t.cells.length<4)t.cells=[]
 if(!t.cells.length){win();tell('糖壳碎啦！试试拉开果冻')}
 for(const f of close)burst(t.x+f.x,t.y+f.y,'#ffa780',2,'chip',1.5)
 note(6400,900,.18,.5,'noise');note(240,63,.09,.22,'triangle');buzz(19);t.wv+=1.6
}
function letGo(p,cancel){
 const g=p.grip;if(!g)return
 const t=toy;g.p=null
 if(!cancel){
  const fresh=performance.now()-p.stamp<100
  if(!hands.size){
   t.vx=clamp(.57*t.vx+(fresh?p.vx*.66:0),-10,10)
   t.vy=clamp(.57*t.vy+(fresh?p.vy*.66:0),-10,10)
  }
  t.wv-=3+Math.min(4,dist(g.dx,g.dy)*3);t.ev+=g.dx*13
  burst(p.x,p.y,'#fff399',6);note(176,540,.19,.1);buzz(9)
 }
}
function stepSoft(dt){
 const t=toy,live=t.grips.filter(g=>g.p),n=live.length
 let tx=0,ty=t.home
 if(n){
  ty=0
  for(const g of live){tx+=(g.p.x-g.x)/n;ty+=(g.p.y-g.y)/n}
 }
 if(n===1){
  // The grip travels farther than the centre, especially on an ear.
  const g=live[0],follow=mode===0&&g.y<-.65?.54:mode===4?.61:t.cells.length?.44:.83
  tx*=follow;ty=t.home+(ty-t.home)*follow
 }
 const maxX=Math.max(.22,W/2-.9),minY=-H/2+(mode===0?1.32:.83),maxY=H/2-.79
 tx=clamp(tx,-maxX,maxX);ty=clamp(ty,minY,maxY)
 const k=n?(mode===4?105:176):13,drag=n?20:3.8
 t.vx+=((tx-t.x)*k-t.vx*drag)*dt;t.vy+=((ty-t.y)*k-t.vy*drag)*dt
 t.x+=t.vx*dt;t.y+=t.vy*dt
 for(const [pos,v,lo,hi] of [['x','vx',-maxX,maxX],['y','vy',minY,maxY]]){
  if(t[pos]<lo||t[pos]>hi){
   t[pos]=clamp(t[pos],lo,hi)
   if(Math.abs(t[v])>1.55){t.wv+=pos==='x'?-5:5;note(220,90,.1,.08);buzz(8)}
   t[v]*=-.6
  }
 }
 t.pv+=((Math.min(n,1)-t.press)*190-t.pv*17)*dt;t.press+=t.pv*dt
 t.wv+=(-t.wobble*142-t.wv*6.7)*dt;t.wobble+=t.wv*dt
 t.ev+=(-t.ear*83-t.ev*8-t.vx*6)*dt;t.ear+=t.ev*dt
 t.tilt+=(clamp(-.046*t.vx,-.32,.32)-t.tilt)*dt*9
 for(const g of t.grips){
  let dx=g.p?g.p.x-t.x-g.x:0,dy=g.p?g.p.y-t.y-g.y:0
  const max=mode===4?1.47:1.06,f=Math.min(1,max/(dist(dx,dy)||1)),speed=g.p?32:12
  g.dx+=(dx*f-g.dx)*speed*dt;g.dy+=(dy*f-g.dy)*speed*dt;g.str+=((g.p?1:0)-g.str)*dt*speed
 }
 t.grips=t.grips.filter(g=>g.p||g.str>.008)
}
function prepareSoft(){
 const t=toy
 const squash=.13*t.press+.53*t.wobble+.012*Math.sin(clock*2.6)
 t.sx=1+squash;t.sy=1-squash;t.cos=Math.cos(t.tilt);t.sin=Math.sin(t.tilt)
 t.wave=Math.sin(clock*3.1);t.wave2=Math.cos(clock*2.5)
}
// Same local displacement field for the mesh vertices, face and canvas contours.
function deform(x,y,z,out){
 const t=toy
 let u=x*t.sx,v=y*t.sy,d=z,ear=Math.max(0,-y-.6)
 u+=ear*ear*(t.ear+.035*t.wave)
 if(mode===4){u+=y*t.wave*.125;v+=.058*t.wave2*(x*x*2-1)}
 for(const g of t.grips){
  let dx=x-g.x,dy=y-g.y,a=(dx*dx+dy*dy),w=1/(1+a*(mode===4?1.86:3.25)),dent=g.str/(1+a*13)
  u+=g.dx*w+dx*dent*.32;v+=g.dy*w+dy*dent*.32
  d-=dent*.38*Math.max(0,z)
 }
 out.x=t.x+u*t.cos-v*t.sin;out.y=t.y+v*t.cos+u*t.sin;out.z=d
 return out
}
const at=(x,y)=>deform(x,y,0,{})
function contour(c,b){
 c.beginPath()
 const ca=Math.cos(b.angle),sa=Math.sin(b.angle)
 for(let i=0;i<72;i++){
  const x=b.w*Math.cos(i*TAU/72),y=b.h*Math.sin(i*TAU/72)
  const p=at(b.x+x*ca-y*sa,b.y+y*ca+x*sa)
  if(!i)c.moveTo(p.x,p.y);else c.lineTo(p.x,p.y)
 }
 c.closePath()
}
function softCanvas(c){
 for(const b of toy.parts){
  c.save();contour(c,b);c.clip()
  let p=at(b.x,b.y)
  c.translate(p.x,p.y);c.rotate(b.angle+toy.tilt)
  c.scale(b.w*toy.sx,b.h*toy.sy)
  const col=b.color,shade=skin===1||skin===3?'#4787be':'#c15e9e'
  c.fillStyle=glow(c,-.18,-.42,1.54,tint(col,.82),tint(col,.23),col,shade,tint(col,.35))
  c.fillRect(-6,-6,12,12);c.restore()
  if(b.w>.17){
   let s=at(b.x-b.w*.38+Math.sin(b.angle)*b.h*.63,b.y-b.h*.64)
   disk(c,s.x,s.y,b.w*.145,b.w*.056,'#ffffffb0',-.53+b.angle+toy.tilt)
  }
 }
}
function local(c,x,y,draw){
 const p=at(x,y),u=at(x+.02,y),v=at(x,y+.02)
 c.save();c.translate(p.x,p.y)
 c.transform(clamp((u.x-p.x)*50,.58,1.65),clamp((u.y-p.y)*50,-.65,.65),clamp((v.x-p.x)*50,-.65,.65),clamp((v.y-p.y)*50,.48,1.65),0,0)
 draw(c);c.restore()
}
function face(c){
 const blink=(clock%4.7>4.57),squint=toy.press>.65
 for(const k of [-1,1]){
  local(c,k*.56,.134,c=>{
   disk(c,0,0,.171,.096,glow(c,0,0,.17,'#ff719c','#ff7b9bbc','#ff82a200'))
   for(let j=-1;j<=1;j++)line(c,[[j*.042,-.016],[j*.042-.014,.017]],'#fff0edbd',.013)
  })
  local(c,k*.35,.01,c=>{
   if(squint)line(c,[[.049*k,-.061],[-.044*k,0],[.049*k,.046]],'#532941',.04)
   else if(blink)line(c,[[-.071,0],[0,.018],[.071,0]],'#532941',.035)
   else{
    disk(c,0,0,.087,.117,grad(c,-.1,.2,'#371c44','#572944','#9c5065'))
    disk(c,-.022,-.046,.033,.033,'white');disk(c,.038,.03,.013,.014,'#fff5e1')
   }
  })
 }
 local(c,0,.103,c=>{
  if(squint){disk(c,0,.046,.068,.076,'#71364a');disk(c,0,.079,.048,.03,'#ff8c9c')}
  else{
   c.beginPath();c.moveTo(-.096,.017);c.quadraticCurveTo(-.059,.091,0,.013);c.quadraticCurveTo(.059,.091,.096,.017);c.lineWidth=.024;c.strokeStyle='#572944';c.stroke()
  }
  disk(c,0,-.008,.039,.027,'#9b425f')
 })
 local(c,.56,-.617,c=>{
  c.rotate(.26);c.lineJoin='round';c.beginPath()
  for(let i=0;i<10;i++){
   let r=i%2?.102:.174,a=i*TAU/10-Math.PI/2
   c.lineTo(Math.cos(a)*r,Math.sin(a)*r)
  }
  c.closePath();c.strokeStyle='#ed9258';c.lineWidth=.06;c.stroke();c.fillStyle=grad(c,-.18,.34,'#fff7af','#ffbb48');c.fill();c.strokeStyle='#ffda67';c.lineWidth=.043;c.stroke()
  disk(c,-.04,-.074,.03,.021,'white',-.4)
 })
}
function shell(c){
 const t=toy
 if(!t.cells.length)return
 const shells=[['#fff4ce','#ffc086','#e27656','#90385a'],['#ffdbb6','#b57052','#753446','#572639'],['#fff9e0','#ff99bc','#ed578e','#9b3376']]
 const q=at(-.26,-.53),icing=glow(c,q.x,q.y,1.62,...shells[flavor])
 for(const f of t.cells){
  c.beginPath()
  for(const [x,y] of f.q){const p=at(x,y);c.lineTo(p.x,p.y)}
  c.closePath();c.fillStyle=icing;c.fill();c.lineJoin='round'
  c.strokeStyle=t.cells.length===56?'#ffefb460':'#a44456';c.lineWidth=.016;c.stroke()
  if(f.a>2&&dist(f.x,f.y)>.18){
   const p=at(f.x,f.y),u=.046*Math.cos(f.a),v=.046*Math.sin(f.a)
   line(c,[[p.x-u,p.y-v],[p.x+u,p.y+v]],f.col,.04)
  }
 }
}
// The contact shadow and bright lip stay attached to the pressed patch.
function dimples(c){
 for(const g of toy.grips){
  if(g.str<.05)continue
  const b=toy.parts.find(b=>b.w===1||b.y<-.8&&g.y<-.75&&b.x*g.x>0)
  const p=at(g.x,g.y),r=(b.w<1?.19:.31)*Math.sqrt(g.str)
  c.save();contour(c,b);c.clip()
  c.translate(p.x,p.y);c.scale(1,.83)
  c.globalAlpha=.7*g.str
  disk(c,0,0,r,r,glow(c,0,-r*.15,r,'#6d1b6190','#89286c5c','#fff5fc55','#fff0'))
  c.beginPath();c.ellipse(0,0,.73*r,.72*r,0,.61,2.03)
  c.strokeStyle='#fff8';c.lineWidth=.026;c.stroke()
  c.restore()
 }
}
function drawSoft(useGL){
 const t=toy
 const floor=Math.min(H*.5-.17,t.home+1.01)
 shadow(bg,.65*t.x,floor,1.17,.175,clamp(.29+(t.y-t.home)*.17,.06,.42))
 if(!useGL)softCanvas(ctx)
 if(t.grips.length)dimples(ctx)
 if(mode===0)face(ctx)
 else{
  for(const s of t.glints){
   let p=at(s.x,s.y)
   ctx.globalAlpha=.66+.32*Math.sin(clock*3+s.a)
   if(s.a>2)star(ctx,p.x,p.y,s.r,s.a>4?'white':'#ffedac',s.a+clock*.35)
   else disk(ctx,p.x,p.y,s.r,s.r,'#ffffff7c')
  }
  ctx.globalAlpha=1
  if(mode===2)shell(ctx)
 }
}
