import * as T from 'three'
import { buildRoom, cloth, type Rig, type Room } from './scenes'
import type { Pose } from './edition'

const clamp=(x:number)=>T.MathUtils.clamp(x,0,1)
const smooth=(x:number)=>{const t=clamp(x);return t*t*(3-2*t)}
type Shot = {eye:T.Vector3;look:T.Vector3;fov:number}

function dispose(node:T.Object3D){
  const gs=new Set<T.BufferGeometry>(),ms=new Set<T.Material>(),ts=new Set<T.Texture>()
  node.traverse(o=>{
    if(!(o instanceof T.Mesh))return
    gs.add(o.geometry)
    for(const m of (Array.isArray(o.material)?o.material:[o.material]) as T.Material[]){
      ms.add(m)
      for(const value of Object.values(m))if(value instanceof T.Texture)ts.add(value)
    }
    if(o instanceof T.InstancedMesh)o.dispose()
  })
  ts.forEach(t=>t.dispose());ms.forEach(m=>m.dispose());gs.forEach(g=>g.dispose())
}

export function mountFolds(host:HTMLElement, onLost:()=>void) {
  const renderer=new T.WebGLRenderer({alpha:false,antialias:true,powerPreference:'high-performance'})
  renderer.setClearColor('#0B1421')
  renderer.outputColorSpace=T.SRGBColorSpace
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.07
  renderer.domElement.setAttribute('aria-hidden','true')
  host.append(renderer.domElement)
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(36,1,.06,250)
  scene.add(camera)
  const light=new T.DirectionalLight('#ffd8ab',3.55)
  const sky=new T.HemisphereLight('#dbebff','#523e38',2.15)
  const reflect=new T.DirectionalLight('#a0bded',1.25)
  const warm=new T.DirectionalLight('#ffc080',.67)
  light.position.set(-8,12,7);reflect.position.set(7,5,-9);warm.position.set(4,1,10)
  scene.add(light,sky,reflect,warm)
  const veil=cloth(false,3.50,2.55,[3,0,-1.34])
  veil.mesh.material.emissive.set('#152842');veil.mesh.material.emissiveIntensity=.85
  camera.add(veil.mesh);veil.mesh.visible=false
  const local=window.matchMedia('(prefers-reduced-motion: reduce)')
  const tmp=new T.Vector3(), tmp2=new T.Vector3()
  let destroyed=false, paused=false, lost=false, frame=0, sequence=0
  let active:Room|undefined, pose:Pose={chapter:'cover',index:0}, pending:Room|undefined, pull=0, signal:number|null=null
  let a:Shot={eye:new T.Vector3(0,3,12),look:new T.Vector3(),fov:37}
  let motion:{start:number;token:number;target:Pose;commit:()=>void;from:Shot;fromPose:number;change:boolean;switched:boolean}|undefined
  let resolution={w:0,h:0}

  const rigShot=(r:Rig,isAlign=false):Shot=>{
    const portrait=resolution.w/resolution.h<1.35
    const eye=new T.Vector3(...r.eye), look=new T.Vector3(...r.look)
    if(portrait&&!isAlign){
      const factor=1+Math.min(.3,(1.36-resolution.w/resolution.h)*.37)
      eye.sub(look).multiplyScalar(factor).add(look)
    }
    return {eye,look,fov:r.fov??36}
  }
  const shot=(room:Room,index:number):Shot=>rigShot(room.rigs[Math.min(room.rigs.length-1,index)],pose.chapter==='mapo'&&index===3)
  function track(value:number){
    const view=active?.trace
    if(!view)return
    const part=value*(view.rigs.length-1)
    const i=Math.min(view.rigs.length-2,Math.floor(part))
    const t=smooth(part-i)
    const start=rigShot(view.rigs[i]),end=rigShot(view.rigs[i+1])
    a={eye:start.eye.lerp(end.eye,t),look:start.look.lerp(end.look,t),fov:T.MathUtils.lerp(start.fov,end.fov,t)}
    view.apply(value)
    host.dataset.signalCamera=a.eye.toArray().map(n=>n.toFixed(2)).join(',')
  }
  function setSignal(value:number|null){
    if(!active||destroyed||!active.trace)return
    if(motion)finish()
    signal=value===null?null:clamp(value)
    if(signal===null){
      delete host.dataset.signalCamera
      active.apply(pose.index,0);a=shot(active,pose.index)
    }else track(signal)
    draw()
  }
  function size(){
    if(destroyed)return
    const rect=host.getBoundingClientRect();if(!rect.width||!rect.height)return
    resolution={w:rect.width,h:rect.height}
    camera.aspect=rect.width/rect.height
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,rect.width<820?1.25:1.75))
    renderer.setSize(resolution.w,resolution.h)
    if(active&&!motion){if(signal!==null)track(signal);else a=shot(active,pose.index)}
    draw()
  }
  function draw(){
    if(!active||lost||!resolution.w||!resolution.h)return
    camera.position.copy(a.eye);camera.lookAt(a.look);camera.fov=a.fov
    const offset=resolution.w>820 && pose.chapter!=='cover' ? -.16*resolution.w : 0
    camera.setViewOffset(resolution.w,resolution.h,offset,0,resolution.w,resolution.h)
    camera.updateProjectionMatrix()
    renderer.render(scene,camera)
    host.dataset.calls=String(renderer.info.render.calls)
    host.dataset.triangles=String(renderer.info.render.triangles)
    if(pose.chapter==='mapo'&&pose.index===3&&!motion&&active.columns&&active.cloth){
      let max=0
      for(let i=0;i<3;i++){
        active.cloth.marker(i,tmp).project(camera);tmp2.copy(active.columns[i]).project(camera)
        if(Math.max(Math.abs(tmp.x),Math.abs(tmp.y),Math.abs(tmp.z),Math.abs(tmp2.x),Math.abs(tmp2.y),Math.abs(tmp2.z))>=1){max=Infinity;break}
        max=Math.max(max,Math.hypot((tmp.x-tmp2.x)*resolution.w*.5,(tmp.y-tmp2.y)*resolution.h*.5))
      }
      host.dataset.alignment=Number.isFinite(max)?max.toFixed(3):'offstage'
    }else delete host.dataset.alignment
  }
  function swap(room:Room,p:Pose){
    if(active){scene.remove(active.group);dispose(active.group)}
    active=room;pose=p
    scene.background=new T.Color(room.bg)
    scene.fog=new T.FogExp2(room.bg,p.chapter==='cover'?.015:.026)
    light.color.set(room.light)
    scene.add(room.group)
    room.apply(p.index,0)
    a=shot(room,p.index)
    pending=undefined
  }
  function finish(){
    if(!motion||!active)return
    const m=motion;motion=undefined
    if(m.change&&!m.switched&&pending){swap(pending,m.target);m.commit()}
    else if(!m.change){pose=m.target;m.commit()}
    veil.mesh.visible=false
    active.apply(pose.index,0);a=shot(active,pose.index)
    draw()
  }
  function tick(now:number){
    frame=0
    if(destroyed||paused||document.hidden||!motion||!active)return
    const m=motion
    if(m.token!==sequence)return
    const elapsed=now-m.start
    if(m.change){
      if(elapsed>=980){finish();return}
      veil.mesh.visible=true
      const cover=elapsed<360?smooth(elapsed/360):elapsed<440?1:1-smooth((elapsed-440)/540)
      veil.mesh.position.set((elapsed<440?1:-1)*(1-cover)*3.25,-.02,-1.37)
      veil.mesh.rotation.z=(1-cover)*-.22
      veil.progress(.5+.46*cover)
      if(elapsed>=400&&!m.switched&&pending){
        swap(pending,m.target);m.switched=true;m.commit()
      }
    }else{
      const d=m.target.chapter==='mapo'&&m.target.index===3?1250:990
      if(elapsed>=d){finish();return}
      const t=smooth(elapsed/d), end=shot(active,m.target.index)
      a={eye:m.from.eye.clone().lerp(end.eye,t),look:m.from.look.clone().lerp(end.look,t),fov:T.MathUtils.lerp(m.from.fov,end.fov,t)}
      active.apply(T.MathUtils.lerp(m.fromPose,m.target.index,t),pull*(1-t))
    }
    draw();frame=requestAnimationFrame(tick)
  }
  function go(p:Pose, commit:()=>void, immediate=false){
    if(destroyed||lost){commit();return}
    signal=null;delete host.dataset.signalCamera
    const token=++sequence
    cancelAnimationFrame(frame);frame=0
    if(pending){dispose(pending.group);pending=undefined}
    veil.mesh.visible=false
    if(!active){swap(buildRoom(p.chapter),p);draw();commit();return}
    const change=p.chapter!==pose.chapter
    motion=undefined
    if(change)pending=buildRoom(p.chapter)
    if(immediate||local.matches||document.hidden||paused||(p.chapter===pose.chapter&&p.index===pose.index)){
      if(pending)swap(pending,p)
      pose=p;active.apply(p.index,0);a=shot(active,p.index);pull=0;draw();commit();return
    }
    motion={start:performance.now(),token,target:p,commit,from:a,fromPose:pose.index,change,switched:false}
    frame=requestAnimationFrame(tick)
  }
  function setPull(p:number){
    if(motion||!active||local.matches||destroyed||paused)return
    pull=clamp(p)
    if(pose.chapter==='mapo'&&pose.index===2){
      const end=shot(active,3), from=shot(active,2)
      const t=smooth(pull)
      a={eye:from.eye.lerp(end.eye,t),look:from.look.lerp(end.look,t),fov:T.MathUtils.lerp(from.fov,end.fov,t)}
    }
    active.apply(pose.index,pull);draw()
  }
  function stopOnHidden(){if(document.hidden){cancelAnimationFrame(frame);frame=0;finish()}}
  function stopOnMotion(){if(local.matches)finish()}
  function contextLost(e:Event){e.preventDefault();lost=true;cancelAnimationFrame(frame);frame=0;onLost()}
  const observer=new ResizeObserver(size);observer.observe(host);size()
  local.addEventListener('change',stopOnMotion)
  document.addEventListener('visibilitychange',stopOnHidden)
  renderer.domElement.addEventListener('webglcontextlost',contextLost)
  return {
    go,setPull,setSignal,
    pause(value:boolean){paused=value;if(paused){cancelAnimationFrame(frame);frame=0;finish()}},
    destroy(){
      destroyed=true;cancelAnimationFrame(frame);observer.disconnect()
      local.removeEventListener('change',stopOnMotion)
      document.removeEventListener('visibilitychange',stopOnHidden)
      renderer.domElement.removeEventListener('webglcontextlost',contextLost)
      if(pending)dispose(pending.group)
      dispose(scene);renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove()
    },
  }
}
