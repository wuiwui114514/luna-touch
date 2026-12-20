// The canvas path is self-contained and never requires a WebGL context.
let gpu=null,failedGL=false
function fallback(err){
 if(gpu)try{gpu.r.dispose()}catch{}
 gpu=null;failedGL=true;world.hidden=true
 console.info('Canvas compatibility mode',err?.message||'')
}
world.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()})
function setupGL(){
 if(location.pathname.endsWith('/lite.html')||location.hash==='#lite'||!window.THREE||!window.WebGLRenderingContext||failedGL)return
 try{
  const T=window.THREE,opts={alpha:true,antialias:true,failIfMajorPerformanceCaveat:true,powerPreference:'low-power'}
  const context=world.getContext('webgl2',opts)||world.getContext('webgl',opts)
  if(!context)return fallback()
  const r=new T.WebGLRenderer({...opts,canvas:world,context})
  r.debug.onShaderError=()=>{throw Error('Shader unavailable')}
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,30)
  camera.position.z=10
  scene.add(new T.HemisphereLight(0xfff7ff,0xd6b5ff,1.94))
  const sun=new T.DirectionalLight(0xfff5da,1.78)
  sun.position.set(-3,5,4);scene.add(sun)
  const group=new T.Group();scene.add(group)
  gpu={T,r,scene,camera,group,objects:[]}
 }catch(e){fallback(e)}
}
function resizeGL(){
 if(!gpu)return
 try{
  const {r,camera}=gpu
  r.setPixelRatio(dpr);r.setSize(area.clientWidth,area.clientHeight,false)
  Object.assign(camera,{left:-W/2,right:W/2,top:H/2,bottom:-H/2});camera.updateProjectionMatrix()
 }catch(e){fallback(e)}
}
function glStart(){
 world.hidden=true
 if(!gpu)return
 try{
  const {T,group}=gpu
  for(const o of group.children){o.geometry.dispose();o.material.dispose()}
  group.clear();gpu.objects=[]
  if(!isSoft()&&mode!==1&&mode!==3)return
  world.hidden=false
  function add(geo,mat,data){
   const m=new T.Mesh(geo,mat)
   m.frustumCulled=false;group.add(m);gpu.objects.push({m,data})
  }
  if(isSoft()){
   for(const b of toy.parts){
    const seg=b.w>.6?56:24
    const geo=new T.SphereGeometry(1,seg,seg/2)
    geo.scale(b.w,b.h,b.d);geo.rotateZ(-b.angle);geo.translate(b.x,-b.y,b.z)
    b.rest=geo.attributes.position.array.slice()
    // Candy-like edge light, soft skylight and two reflections.
    const mat=new T.ShaderMaterial({
     uniforms:{paint:{value:new T.Color(b.color).convertLinearToSRGB()},jelly:{value:mode===0?0:1}},
     vertexShader:`varying vec3 N;
      void main(){ N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
     fragmentShader:`varying vec3 N; uniform vec3 paint;uniform float jelly;
     void main(){
       vec3 n=normalize(N);
       float diff=dot(n,normalize(vec3(-.36,.79,.69)));
       float edge=pow(1.-max(n.z,0.),2.);
       float shine=max(0.,dot(n,normalize(vec3(-.49,.56,.78))));
       float second=max(0.,dot(n,normalize(vec3(.55,.4,.74))));
       vec3 shade=mix(paint*vec3(.71,.46,.67),paint,smoothstep(-.72,.46,diff));
       vec3 col=mix(shade,vec3(1.,.983,.99),.56*pow(max(diff,0.),2.8));
       col+=vec3(.06,.014,.059)*(1.-n.z);
       col=mix(col,vec3(1.,.86,.98),.78*edge);
       col+=vec3(.13,.14,.19)*pow(shine,18.)+vec3(.47)*smoothstep(.983,.998,shine);
       col+=vec3(.09,.071,.09)*pow(second,14.);
       col+=jelly*vec3(.16,.25,.23)*pow(max(-n.y,0.),2.);
       gl_FragColor=vec4(col,1.);
     }`
    })
    add(geo,mat,b)
   }
  }else if(mode===1){
   for(const k of state.keys){
    const shape=new T.Shape(),x=-k.w*.5,y=-k.h*.5,r=.035
    shape.moveTo(x+r,y);shape.lineTo(-x-r,y);shape.quadraticCurveTo(-x,y,-x,y+r)
    shape.lineTo(-x,-y-r);shape.quadraticCurveTo(-x,-y,-x-r,-y);shape.lineTo(x+r,-y)
    shape.quadraticCurveTo(x,-y,x,-y-r);shape.lineTo(x,y+r);shape.quadraticCurveTo(x,y,x+r,y)
    const geo=new T.ExtrudeGeometry(shape,{depth:.14,bevelThickness:.018,bevelSize:.008,bevelSegments:3,curveSegments:5})
    geo.rotateX(-.18)
    add(geo,new T.MeshStandardMaterial({color:k.black?'#493561':'#fffbff',roughness:.32}),k)
   }
  }else{
   for(const d of state.dots)add(new T.SphereGeometry(.196,24,16),new T.MeshStandardMaterial({roughness:.23}),d)
  }
 }catch(e){fallback(e)}
}
function drawGL(){
 if(!gpu||world.hidden)return
 try{
  const {objects,r,scene,camera}=gpu,q={}
  for(const {m,data:b} of objects){
   if(isSoft()){
    const pos=m.geometry.attributes.position,a=b.rest
    for(let i=0;i<a.length;i+=3){
     deform(a[i],-a[i+1],a[i+2],q)
     pos.array[i]=q.x;pos.array[i+1]=-q.y;pos.array[i+2]=q.z
    }
    pos.needsUpdate=true;m.geometry.computeVertexNormals()
   }else if(mode===1){
    m.position.set(b.x,-b.y-.057*b.press,b.black?.56:.05)
    m.material.emissive.set(rainbow[b.i]);m.material.emissiveIntensity=b.press*.42
   }else{
    const f=Math.max(.015,Math.abs(Math.cos(Math.PI*state.flip)))
    m.position.set(b.x*f,-b.y,0)
    m.visible=b.p<.99;m.scale.set(f*(1-b.p),1-b.p,.82*(1-b.p))
    m.material.color.set(rainbow[(Math.round(b.y/.477+2.5)+state.offset)%8])
   }
  }
  r.render(scene,camera)
  if(r.getContext().isContextLost())fallback()
 }catch(e){fallback(e)}
}
