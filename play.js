const $=s=>document.querySelector(s),area=$('main'),T=THREE,r=new T.WebGLRenderer({alpha:true,antialias:true}),s=new T.Scene,c=new T.OrthographicCamera(-4,4,4,-4,.1,60),g=new T.Group
area.append(r.domElement);r.setPixelRatio(Math.min(devicePixelRatio,2));c.position.z=15;s.add(g,new T.HemisphereLight(0xffefff,0xb189ff,1.65))
function light(x,y,z,color,i){let l=new T.DirectionalLight(color,i);l.position.set(x,y,z);s.add(l)}
light(-4,6,5,0xfff1de,2);light(4,3,-3,0x9befff,3)
function resize(){let w=area.clientWidth,h=area.clientHeight,a=w/h;c.right=Math.max(4,3.6*a);c.left=-c.right;c.top=c.right/a;c.bottom=-c.top;c.updateProjectionMatrix();r.setSize(w,h)}
new ResizeObserver(resize).observe(area);resize()
const sphere=new T.SphereGeometry(1,40,28),box=new T.BoxGeometry,chip=new T.OctahedronGeometry,tri=new T.BufferGeometry(),palette=[0xff86bb,0xffbb77,0xffeb89,0x6fe0ca,0x81bfff,0xb699ff,0xf098ed]
function mesh(geo,color,x,y,z,w,h,d,parent=g){
let m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.27}));parent.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m}
const ball=(...a)=>mesh(sphere,...a)
for(let i=0;i<24;i++){let x=(2.65+Math.random()*2.4)*(i%2?1:-1),y=Math.random()*8-4;mesh(chip,palette[i%7],x,y,-3,.07,.14,.07,s)}
let mode,count=0,ac,audioOn=true,targets=[],pieces=[],toy,press=0,broken=0,contacts=new Map
$('#sound').onclick=e=>{audioOn=!audioOn;e.target.textContent=audioOn?'♫ 开':'♫ 关'}
function tone(n,d=.5,type='sine'){
if(!audioOn||!window.AudioContext)return
ac??=new AudioContext();ac.resume();let o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.value=261.63*2**(n/12);v.gain.setValueAtTime(.16,t);v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v).connect(ac.destination);o.start();o.stop(t+d)}
const tabs=[...document.querySelectorAll('nav button')]
tabs.forEach((b,i)=>b.onclick=()=>start(i));$('#reset').onclick=()=>start(mode)
function start(i){
mode=i;contacts.clear();g.traverse(m=>{m.material?.dispose();if(m.geometry?.type==='BufferGeometry'||m.geometry?.type==='IcosahedronGeometry')m.geometry.dispose()});g.clear();targets=[];pieces=[];press=broken=0
tabs.forEach((b,j)=>b.classList.toggle('on',i===j))
$('h1').textContent=['月光软糖兔','星河钢琴','草莓脆皮球','彩虹泡泡板'][i]
$('p').textContent=['按住揉一揉，松手看它弹起来','滑动琴键，也可以多指合奏','点碎糖壳，露出里面的草莓冻','一路滑过去，戳完自动翻面'][i]
toy=new T.Group;g.add(toy)
if(i===0||i===2){
ball(0x7654bf,0,-2.33,-1,2.8,.51,1);ball(0xffc9ff,0,-2.2,-.9,2.8,.48,1)
let body=ball(i?0xff3979:0xffa9cf,0,i?0:-.48,0,2, i?2:1.74,2,toy);targets.push(body)
if(!i){
for(let k of [-1,1]){
for(let j=0;j<2;j++)ball(j?0xff72ae:0xffbadc,k*.87,1.48,j?.46:0,j?.26:.54,j?.84:1.23,.52-j*.38,toy).rotation.z=-k*.22
ball(0x3b1944,k*.73,-.36,1.86,.16,.225,.12,toy);ball(0xffffff,k*.73-.04,-.29,1.98,.046,.05,.04,toy);ball(0xff6095,k*1.16,-.69,1.62,.31,.135,.08,toy)
ball(0xffbfdf,k*1.21,-1.87,1,.55,.36,.5,toy)}
ball(0x552040,0,-.66,2,.13,.1,.07,toy)
}else{
let geo=new T.IcosahedronGeometry(2.16,2),pos=geo.attributes.position
for(let j=0;j<pos.count;j+=3){
let vs=[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(pos,j+k)),center=vs.reduce((a,b)=>a.add(b),new T.Vector3).divideScalar(3)
let f=new T.BufferGeometry().setFromPoints(vs.map(v=>v.sub(center).multiplyScalar(.988)));f.computeVertexNormals()
let m=mesh(f,[0xffd68b,0xffb273,0xffedbd][j/3%3],...center.toArray(),1,1,1,toy);m.material.side=T.DoubleSide;targets.push(m)}
geo.dispose()}
}else if(i===1){
toy.rotation.x=-.28
function key(x,black,n){let m=mesh(box,black?0x352758:0xfff6ff,x,black?.86:0,black?.4:0,black?.54:.965,black?2.62:4.4,.46,toy);m.note=n;m.base=m.position.z;targets.push(m);if(!black)ball(palette[x+3],x,-1.62,.25,.14,.14,.06,toy)}
;[0,2,4,5,7,9,11].forEach((n,j)=>{key(j-3,false,n);if([0,1,3,4,5].includes(j))key(j-2.5,true,n+1)})
}else for(let j=0;j<36;j++)targets.push(ball(palette[Math.floor(j/6)],(j%6-2.5)*1.05,(2.5-Math.floor(j/6))*1.05,0,.5,.5,.51,toy))
}
const ray=new T.Raycaster
function touch(e){
let rect=area.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width*2-1,y=1-(e.clientY-rect.top)/rect.height*2
ray.setFromCamera({x,y},c);let hit=ray.intersectObjects(targets,false)[0],m=hit?.object
if(!mode){toy.rotation.z=-x*.42;toy.rotation.x=-y*.35;m=toy}
if(!m||contacts.get(e.pointerId)===m||m.done)return
contacts.set(e.pointerId,m);$('#score').textContent='✦ '+(++count)
if(mode===1){tone(m.note,1.6);tone(m.note+12,.26);m.down=1;return}
navigator.vibrate?.(12)
if(mode===3){tone(4+broken%12,.13);m.done=true;m.material.color.multiplyScalar(.32);broken++;return}
press=1
if(!mode){tone(-5+count%5,.25);return}
tone(-14,.12,'triangle')
let nearby=targets.slice(1).sort((a,b)=>a.position.distanceToSquared(m.position)-b.position.distanceToSquared(m.position)).slice(0,21)
for(let f of nearby){targets.splice(targets.indexOf(f),1);f.v=f.position.clone().normalize().multiplyScalar(.08+Math.random()*.14);pieces.push(f)}
if(targets.length===1)$('p').textContent='糖壳碎啦！点「重新玩」再来一颗'
}
area.onpointerdown=e=>{area.setPointerCapture(e.pointerId);contacts.set(e.pointerId,null);touch(e)}
area.onpointermove=e=>{if(contacts.has(e.pointerId))touch(e)}
area.onlostpointercapture=area.onpointercancel=area.onpointerup=e=>contacts.delete(e.pointerId)
start(0)
function frame(t){
requestAnimationFrame(frame)
if(mode===0||mode===2){
press+=((!mode&&contacts.size?.85:0)-press)*.16
toy.scale.set(1+.18*press,1-.32*press,1);toy.position.y=-.68*press+.06*Math.sin(t*.002)
if(!mode&&!contacts.size){toy.rotation.z*=.87;toy.rotation.x*=.87}
if(mode===2)toy.rotation.y+=.005
for(let f of pieces)if(f.visible){f.position.add(f.v);f.v.y-=.009;f.rotation.x+=.12;if(f.position.y< -6)f.visible=false}
}else if(mode===1)for(let m of targets){if(m.down){m.position.z=m.base-.18*m.down;m.material.emissive.setRGB(.45*m.down,.1*m.down,.35*m.down);m.down*=.88}}
else{for(let m of targets)m.scale.z+=((m.done?.09:.51)-m.scale.z)*.25;if(broken===36){toy.rotation.y+=.09;if(toy.rotation.y>=Math.PI)start(3)}}
r.render(s,c)}
requestAnimationFrame(frame)
