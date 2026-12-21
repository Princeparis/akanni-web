import * as T from 'three'
import { batch, cottonTexture, makeRandom, tools3d, texture } from './objects'

type XYZ = [number, number, number]
export type Rig = {eye: XYZ; look: XYZ; fov?: number}
type Tools = ReturnType<typeof tools3d>
type Cloth = ReturnType<typeof cloth>
export type Room = {
  group:T.Group; rigs:Rig[]; bg:string; light:string
  apply:(position:number, pull:number)=>void
  cloth?:Cloth; columns?:T.Vector3[]; trace?:{rigs:Rig[]; apply:(value:number)=>void}
}
const V = (...p: XYZ) => new T.Vector3(...p)

export function cloth(motif: boolean, size: number, h: number, offset: XYZ, foreground = false) {
  const seg=64, rows=40
  const g=new T.PlaneGeometry(size,h,seg,rows)
  const tex=cottonTexture(motif)
  const mat=new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.036,side:T.DoubleSide,roughness:.82})
  const formation=(p:number)=> {
    const out=new Float32Array((seg+1)*(rows+1)*3)
    for(let j=0;j<=rows;j++) for(let i=0;i<=seg;i++){
      const u=i/seg-.5, y=.5-j/rows, edge=j/rows
      const i3=(j*(seg+1)+i)*3
      const roll=Math.sin(u*15+edge*3.6)
      const rest=1-p
      out[i3]=u*size*(.79+.21*p) + rest*edge*(foreground?1.7:1.2)
      out[i3+1]=y*h - rest*(edge*.39+Math.sin(u*7.6)*size*.065*edge)
      out[i3+2]=rest*(roll*.74 + Math.cos(u*9+edge*4)*.47)*Math.sin(edge*Math.PI*.73)+rest*edge*.2
    }
    return new T.BufferAttribute(out,3)
  }
  g.setAttribute('position',formation(0))
  g.morphAttributes.position=[.25,.5,.75,1].map((p,i)=> {
    const a=formation(p); a.name='fold'+(i+1)*25;return a
  })
  g.computeVertexNormals()
  g.computeBoundingSphere()
  const mesh = new T.Mesh(g,mat)
  mesh.frustumCulled=false
  mesh.position.set(...offset)
  const progress=(p:number) => {
    const t=4*T.MathUtils.clamp(p,0,1)
    if(mesh.morphTargetInfluences) for(let i=0;i<4;i++)mesh.morphTargetInfluences[i]=Math.max(0,1-Math.abs(t-(i+1)))
  }
  const marker=(index:number,out:T.Vector3)=> {
    mesh.updateWorldMatrix(true,false)
    return mesh.localToWorld(mesh.getVertexPosition(20*65+[16,32,48][index],out))
  }
  return {mesh,progress,marker}
}

function valley(a:Tools, parent:T.Group, seed=1929, full=true){
  const rng=makeRandom(seed)
  const height=(x:number,z:number)=> -.7+1.58*Math.sin(x*.081+z*.041) + 1.93*Math.cos(z*.052-x*.024)
      + 2.0*Math.sin(x*.038-z*.044)
  const land=new T.PlaneGeometry(145,160,50,53); land.rotateX(-Math.PI/2); land.translate(7,-1,-48)
  const p=land.attributes.position
  const shades=new T.Float32BufferAttribute(new Float32Array(p.count*3),3)
  const col=new T.Color()
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i)
    const y=height(x,z) - 2.3
    p.setY(i,y)
    col.set('#4c564b').lerp(new T.Color('#9a6d50'),T.MathUtils.clamp(.46+Math.sin(x*.21+z*.13)*.26+y*.057,0,1))
    shades.setXYZ(i,col.r,col.g,col.b)
  }
  land.computeVertexNormals();land.setAttribute('color',shades)
  a.mesh(land,new T.MeshStandardMaterial({vertexColors:true,roughness:1}),0,0,0,parent)
  if(!full)return
  const houses=460, wall=new T.BoxGeometry(1,1,1)
  const roof=new T.CylinderGeometry(0,1,1,4,1);roof.rotateY(Math.PI/4)
  const walls=new T.InstancedMesh(wall,a.clay,houses), roofs=new T.InstancedMesh(roof,a.red,houses)
  const dummy=new T.Object3D()
  for(let i=0;i<houses;i++){
    const x=(rng()-.5)*126, z=-7-rng()*113, y=height(x,z)-2.3
    const w=1.5+rng()*2.5, d=1.7+rng()*1.85,h=.7+rng()*1.5
    const angle=(rng()-.5)*.65
    dummy.rotation.set(0,angle,0);dummy.position.set(x,y+h*.45,z);dummy.scale.set(w,h,d);dummy.updateMatrix()
    walls.setMatrixAt(i,dummy.matrix)
    walls.setColorAt(i,new T.Color().setHSL(.08+rng()*.033,.19+rng()*.16,.43+rng()*.43))
    dummy.position.y=y+h+.16;dummy.scale.set(w*.8,h*.56,d*.8);dummy.updateMatrix();roofs.setMatrixAt(i,dummy.matrix)
    roofs.setColorAt(i,new T.Color().setHSL(.02+rng()*.067,.25+rng()*.22,.35+rng()*.45))
  }
  parent.add(walls,roofs)
}

function architecture(a:Tools,parent:T.Group){
  const piers=[-3.7,-2.22,-.74,.74,2.22,3.7]
  a.box(0,.26,.3,13.0,.55,7.15,a.pale,parent)
  a.box(0,.60,-.53,12.5,.16,5.0,a.earth,parent)
  a.box(0,2.18,-1.57,12.2,3.20,2.6,a.pale,parent)
  a.box(0,3.92,-1.39,12.6,.25,3.08,a.paper,parent)
  a.box(0,4.12,-1.39,12.7,.14,3.18,a.red,parent)
  a.box(0,3.69,1.24,8.65,.33,1.92,a.pale,parent)
  a.box(0,3.91,1.22,8.9,.14,2.04,a.paper,parent)
  a.box(0,4.15,1.13,8.49,.40,1.84,a.pale,parent)
  a.roof(0,4.35,1.13,8.7,1.95,.78,parent,a.pale)
  for(let s=0;s<8;s++)a.box(0,.055+s*.065,3.83-s*.19,8.60,.12,1.73,a.pale,parent)
  for(let i=0;i<piers.length;i++){
    const x=piers[i]
    const c=a.active(x,.64,1.84,parent)
    c.name=['pierA','','pierB','','pierC',''][i] || 'portico-column'
    a.box(0,.125,0,.49,.25,.49,a.paper,c)
    a.lathe([[.18,.25],[.19,.32],[.15,.43],[.14,.65],[.122,2.44],[.158,2.78],[.21,2.86]],a.pale,c,22)
    a.box(0,2.89,0,.47,.14,.47,a.paper,c)
    a.box(x,1.44,-.245,.68,1.56,.032,a.soot,parent)
    const arc=Array.from({length:17},(_,j)=>{const t=j/16*Math.PI;return V(x+Math.cos(t)*.39,2.20+Math.sin(t)*.4,-.22)})
    a.tube(arc,.10,a.pale,parent)
  }
  const c=a.mesh(new T.CylinderGeometry(.31,.31,.07,32),a.oak,0,4.45,2.12,parent);c.rotation.x=Math.PI/2
  const f=a.mesh(new T.CylinderGeometry(.256,.256,.08,32),a.paper,0,4.45,2.159,parent);f.rotation.x=Math.PI/2
  a.box(-.072,4.47,2.21,.17,.021,.023,a.soot,parent).rotation.z=-.41
  a.box(0,4.52,2.21,.021,.17,.023,a.soot,parent)
  for(const side of [-1,1]){
    a.box(side*5.42,1.38,-.06,.93,1.65,.14,a.soot,parent)
    const arc=Array.from({length:15},(_,j)=>{const t=j/14*Math.PI;return V(side*5.42+Math.cos(t)*.49,2.22+Math.sin(t)*.52,.02)})
    a.tube(arc,.106,a.paper,parent)
  }
  return [piers[0],piers[2],piers[4]].map(x=>V(x,2.10,1.99))
}

function television(a:Tools,parent:T.Group) {
  const display=new T.MeshBasicMaterial({map:texture((g,s)=>{
    const grad=g.createRadialGradient(s*.49,s*.49,s*.03,s*.5,s*.5,s*.65)
    grad.addColorStop(0,'#435d64');grad.addColorStop(.55,'#273a42');grad.addColorStop(1,'#111923')
    g.fillStyle=grad;g.fillRect(0,0,s,s)
    const rng=makeRandom(1959)
    for(let i=0;i<2400;i++){
      g.fillStyle=i%3?'#c2dacf18':'#00000016';g.fillRect(rng()*s,rng()*s,1+rng()*2,1)
    }
    for(let y=1;y<s;y+=4){g.fillStyle='#0b142144';g.fillRect(0,y,s,1)}
    g.fillStyle='#bfd6c390';g.fillRect(0,s*.49,s,1.8)
  })})
  const shape=new T.Shape()
  shape.moveTo(-1.19,-.77);shape.quadraticCurveTo(-1.22,-.99,-.92,-1.02);shape.quadraticCurveTo(0,-1.10,.92,-1.02);shape.quadraticCurveTo(1.23,-.98,1.24,-.73);shape.quadraticCurveTo(1.28,0,1.20,.72);shape.quadraticCurveTo(1.18,1.02,.90,1.04);shape.quadraticCurveTo(0,1.11,-.92,1.04);shape.quadraticCurveTo(-1.23,1.02,-1.24,.69);shape.quadraticCurveTo(-1.29,0,-1.19,-.77)
  a.box(0,1.43,0,4.03,2.76,1.60,a.oak,parent)
  a.box(-.27,1.48,.81,3.25,2.49,.15,a.soot,parent)
  const bezel=new T.ExtrudeGeometry(shape,{depth:.10,bevelEnabled:true,bevelSize:.08,bevelThickness:.045,steps:1})
  a.mesh(bezel,a.brass,-.38,1.48,.85,parent)
  const g=new T.PlaneGeometry(2.4,1.96,42,36)
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i)
    p.setXYZ(i,x*(1-.11*(y/.98)**4),y*(1-.105*(x/1.2)**4),.17*(1-(x/1.23)**2)*(1-(y/1.02)**2))
  }
  g.computeVertexNormals()
  const screen=a.mesh(g,display,-.38,1.48,1.0,parent)
  for(const y of [.96,1.79,2.38]){
    const knob=a.mesh(new T.CylinderGeometry(.185,.22,.19,30),a.brass,1.52,y,.91,parent);knob.rotation.x=Math.PI/2
    a.box(1.52,y,1.015,.24,.043,.025,a.soot,parent)
  }
  for(let i=0;i<8;i++)a.box(1.52,.39+i*.047,.818,.59,.017,.017,a.soot,parent)
  for(const x of [-1.67,1.66])a.rod(V(x,.23,0),V(x*.9,-.27,0),.07,.091,a.oak,parent)
  return screen
}

export function buildRoom(chapter:string):Room {
  const group=new T.Group()
  const stat=new T.Group(), live=new T.Group()
  group.add(stat,live)
  const a=tools3d(stat), b=tools3d(live)
  const rng=makeRandom(3391+chapter.length*29)
  let bg='#8b969a',light='#ffd8ab'
  let rigs:Rig[]=[]
  let textile:Cloth|undefined, columns:T.Vector3[]|undefined
  let apply:Room['apply']=()=>{}
  let trace:Room['trace']
  const table=(x=0,z=0,m:T.Material=a.oak,w=8,d=4) => {
    a.box(x,-.125,z,w,.21,d,m)
    for(const dx of [-1,1])for(const dz of [-1,1])a.box(x+w*.43*dx,-.7,z+d*.39*dz,.24,1.2,.24,m)
  }
  const ground=(m:T.Material=a.earth)=>a.box(0,-.44,-.8,70,.26,58,m)
  const rig=(x:number,y:number,z:number,u=0,v=1,w=0,fov=36):Rig=>({eye:[x,y,z],look:[u,v,w],fov})

  switch(chapter){
  case 'cover': {
    bg='#627d91'
    valley(a,stat)
    a.tree(-7.8,-2,1.1,3.4,stat)
    const floor=a.box(0,-1.25,3,24,1.1,4.6,a.oak);floor.rotation.z=-.09
    textile=cloth(false,10,5.5,[2.0,2.9,.68],true)
    live.add(textile.mesh)
    textile.mesh.rotation.y=-.36
    textile.mesh.rotation.z=-.2
    rigs=[rig(0,3.2,12.1,.65,2.2,0,38),rig(1.6,3.1,10.1,1.1,1.30,-16,42)]
    apply=(p,pull)=> {
      textile!.progress(pull*.82+p*.94)
      textile!.mesh.position.set(2.05+p*2.1,2.78+5.0*p,.68+.2*p)
      textile!.mesh.rotation.z=-.20-p*.16
    }
    break
  }
  case 'origins':
  case 'arrival': {
    bg='#9c9983';valley(a,stat,1829,false)
    ground(a.earth)
    a.tree(-3.5,-.09,-.6,2.05,stat);a.tree(9.3,-.4,-8,2.9,stat)
    a.tube([V(2,.0,7),V(1,-.02,3),V(-.34,-.18,.8),V(1,-.2,-3),V(3,-.37,-10)],.18,a.pale)
    const rock=new T.DodecahedronGeometry(.54,0)
    for(let i=0;i<42;i++){
      const x=(rng()-.5)*19,z=(rng()-.6)*19
      const o=a.mesh(rock,i%2?a.earth:a.clay,x,-.25,z);o.scale.set(.5+rng(),.16+rng()*.47,.46+rng())
      o.rotation.y=rng()*Math.PI
    }
    if(chapter==='arrival'){
      for(const [x,z,w] of [[4,-2,3.3],[7.5,-5.1,2.8],[-1.8,-7,2.4]]){
        a.house(x,-.28,z,w,w*.76,1.7)
      }
      const roll=b.bundle(2.7,.1,2.8,live,false)
      rigs=[rig(-5,2.4,11,1,1,-1),rig(4.2,2.65,7.7,2.8,.45,2),rig(6.1,2.0,7.6,4,1.05,-2.6)]
      apply=(p)=>{roll.position.y=.45-Math.min(1,p)*.48;roll.rotation.z=.20*(1-Math.min(1,p))}
    }else{
      rigs=[rig(-4,1.85,10,-1,1.6,-2),rig(3.8,2.86,9,-1.6,1.6,-3.3,40)]
    }
    break
  }
  case 'command':
  case 'learning':
  case 'ijaiye':
  case 'efunsetan': {
    bg=chapter==='efunsetan'?'#615f66':'#a29480';ground()
    a.box(0,-.28,0,12,.12,10,a.clay)
    a.house(-4,-.31,-3.7,3.9,2.7,1.98)
    a.house(4.6,-.31,-3.8,3.9,2.7,2.05)
    a.tree(-7,-.31,-3,1.4)
    for(let i=0;i<4;i++)a.bench(-3.5+i*1.68,-.25,-2.1,stat,chapter==='efunsetan')
    a.box(-4.9,.38,0,.43,1.41,5.8,a.clay)
    a.box(5.5,.38,0,.43,1.41,5.8,a.clay)
    if(chapter==='command'){
      const roof=b.active(0,2.3,0)
      b.roof(0,0,0,8.1,4.4,1.43,roof)
      for(const x of [-3.86,3.86])for(const z of [-1.97,1.97]){
        a.box(x,.98,z,.135,2.59,.135,a.oak)
      }
      const totes=a.bundle(2.8,-.27,1.95)
      totes.rotation.y=-.25
      apply=p=>{roof.position.y=2.3+Math.min(p,1)*4.6;roof.rotation.z=Math.min(p,1)*.08}
      rigs=[rig(7,3.4,12,0,1.4,0),rig(3.6,2.5,8,0,.72,-1.1),rig(5,1.77,5,2.65,.44,1.34)]
    } else if(chapter==='learning'){
      a.sheets(-2.6,.08,1.6)
      a.sheets(3.2,.08,.80,stat,.31)
      a.bench(-2.5,-.23,.33)
      a.bench(3.3,-.23,-.25)
      rigs=[rig(-4.6,2.1,6,-2.8,.4,1),rig(4.3,2.3,5,2.9,.35,.1),rig(0,4.9,9,0,.61,-.6)]
    } else if(chapter==='ijaiye'){
      a.bundle(-2.1,-.26,.9)
      a.sheets(3.2,.0,-.6)
      const urn=a.active(.6,-.3,-.15)
      a.lathe([[.25,0],[.42,.12],[.48,.35],[.38,.58],[.19,.63],[.23,.71]],a.red,urn)
      rigs=[rig(-4.6,2.4,7,-1.8,.6,0),rig(5.3,2.0,5,2.9,.25,-.3),rig(0.6,3.6,8,.65,.20,-.2)]
    } else{
      a.bundle(-2.45,-.25,1.4)
      a.bundle(-3.65,-.25,1.35)
      const seat=a.bench(.55,-.25,-.2,stat,true)
      seat.scale.set(1.65,1.45,1.45)
      a.box(0,-.06,-1,4.2,.35,3.8,a.oak)
      const drape=b.active(3.9,2.3,-.95)
      const fabric=cloth(false,3.4,3.0,[0,0,0])
      drape.add(fabric.mesh)
      fabric.mesh.rotation.y=-.28
      apply=p=>{drape.position.x=5-Math.max(0,p-1)*2.3;fabric.progress(Math.max(0,p-1)*.61)}
      rigs=[rig(-5,1.8,6,-2.9,.45,1.2),rig(.2,1.45,5.7,.5,.85,-.2),rig(5.8,2.2,7.2,2.45,1.3,-.4)]
    }
    break
  }
  case 'osogbo':
  case 'kiriji': {
    bg='#5e635b';table(0,0,a.oak,18,12)
    a.contours(0,.015,0)
    const p=[V(-3.65,.34,1.53),V(-2.95,.33,-.1),V(-.1,.56,-.96),V(1.7,.36,-1.9),V(4.43,.32,-1.3)]
    a.tube(p,.039,a.red)
    if(chapter==='kiriji')a.tube([V(-4,.29,-2.2),V(-2,.32,-.94),V(.44,.31,1.6),V(3.82,.25,2.5)],.032,a.moss)
    for(const [x,z] of [[-3.65,1.53],[4.43,-1.3]]){
      const pin=a.active(x,.23,z);a.lathe([[.21,0],[.15,.11],[.066,.3],[.15,.38],[.12,.44],[0,.46]],a.brass,pin)
    }
    const token=b.active(-3.65,.5,1.53)
    b.mesh(new T.SphereGeometry(.11,16,12),b.white,0,0,0,token)
    const path=new T.CatmullRomCurve3(p)
    apply=(pose)=>{token.position.copy(path.getPoint(Math.min(1,pose)));token.position.y+=.18}
    rigs=[rig(-5,4.2,6,-2.4,.24,.7),rig(6,4.8,4.9,2.35,.3,-1.25),rig(.2,10,5,0,.3,0,39)]
    break
  }
  case 'agreement':
  case 'university': {
    bg='#544b49';table(0,0,a.oak,11,6.1)
    for(const x of [-3.15,-.32,2.4]){
      a.sheets(x,.03,-.3,stat,x*.12)
      a.box(x,.045,-1.5,1.16,.12,.29,x<0?a.red:a.dye)
    }
    a.box(0,-.42,-4,15,1.4,.35,a.earth)
    for(let i=0;i<44;i++){
      const w=.12+rng()*.25
      a.box(-6+i*.29,.6+rng()*.11,-3.88,w,.8+rng()*.45,.37,i%4===0?a.dye:i%3===0?a.red:a.earth)
    }
    const leaf=b.sheets(0,.12,0,live)
    apply=p=>{leaf.position.x=-2.8+2.6*p;leaf.rotation.y=-.31+.56*p;leaf.rotation.z=Math.sin(p*Math.PI)*.12}
    rigs=[rig(-4.4,3.5,5,-1.8,.15,-.35),rig(2.7,3.5,5,.6,.16,-.35),rig(5.8,3.3,6.4,.9,.8,-1.3)]
    break
  }
  case 'rail':
  case 'crisis':
  case 'state': {
    bg='#968980';ground(a.earth)
    for(let i=0;i<6;i++){
      const x=-9+i*3.58
      a.house(x,-.27,-4.8,3.4,3.2,2.3)
      a.box(x,.27,-1.97,2.88,.22,1.15,a.oak)
      a.bundle(x,.38,-1.97)
    }
    if(chapter==='rail'){
      for(let i=0;i<14;i++)a.box(i*1.14-7,-.21,2.2,.23,.12,2.2,a.oak)
      for(const z of [1.45,2.95])a.box(0,-.11,z,21,.12,.12,a.steel)
    }else{
      for(const x of [-4.8,3.8]){
        for(const dx of [-1,1])a.box(x+dx*1.44,1.02,.53,.116,2.59,.118,a.oak)
        const awning=cloth(false,3.0,1.85,[x,2.24,.53])
        awning.mesh.rotation.x=-1.14
        awning.progress(.89)
        live.add(awning.mesh)
      }
    }
    const cotton=b.bundle(-3,-.28,.8,live)
    apply=p=>{cotton.position.set(-3+2.6*p, -.27,.8-p*.46);cotton.rotation.y=p*.24}
    rigs=[rig(-5.4,1.64,8,-2.35,.69,0),rig(2.7,2.30,6,1.8,.74,-1.0),rig(6.45,1.61,5.1,4.5,.61,-.7)]
    break
  }
  case 'mapo': {
    bg='#a49c8e';valley(a,stat,1929,true)
    const hall=a.active(); columns=architecture(a,hall)
    const build=a.active()
    a.box(0,-.23,0,12,.57,7.2,a.earth,build)
    a.box(0,.21,2.7,2.45,.43,1.98,a.pale,build)
    for(const x of [-4.1,-2.8,3.2,4.28])for(const z of [-1.8,1.1]){
      a.box(x,.98,z,.14,2.3,.12,a.oak,build)
      a.rod(V(x,1.84,z),V(x,.08,z+1.27),.062,.06,a.oak,build)
    }
    const trowel=b.active(0,.48,2.51,live)
    const shape=new T.Shape()
    shape.moveTo(-.46,-.41);shape.quadraticCurveTo(-.43,.25,0,.69);shape.quadraticCurveTo(.43,.25,.46,-.41);shape.quadraticCurveTo(0,-.5,-.46,-.41)
    const blade=b.mesh(new T.ExtrudeGeometry(shape,{depth:.027,bevelSize:.035,bevelEnabled:true,bevelSegments:2}),b.steel,0,.1,0,trowel)
    blade.rotation.x=-Math.PI/2;blade.rotation.z=.24
    b.rod(V(.09,.13,.38),V(.27,.31,.66),.05,.055,b.steel,trowel)
    b.rod(V(.27,.31,.62),V(.38,.33,1.24),.073,.085,b.soot,trowel)
    // Frontal registration plane. Coordinates are derived from the actual pier meshes, via perspective.
    const zPlane=5.5, zEye=17.8
    const centerX=columns[1].x, centerY=columns[1].y
    const factor=(zEye-zPlane)/(zEye-columns[1].z)
    textile=cloth(true,4*(columns[2].x-centerX)*factor,3.3,[centerX,centerY,zPlane])
    live.add(textile.mesh)
    const papers=b.sheets(-1.5,.31,5.9,live)
    papers.rotation.x=.08
    const c=textile
    const frontal=rig(centerX,centerY,zEye,centerX,centerY,0,33)
    rigs=[rig(2.4,1.64,5.9,.09,.53,2.58,32),rig(7,3.8,15.2,0,2.4,.55,39),rig(-1.3,3.2,13.7,-.55,2.19,2.9),frontal,rig(-.55,2.8,10.1,-.80,2.2,5.5),rig(-3.0,1.77,2.43,3.2,1.58,2.47,47),rig(5.0,2.03,2.32,2.9,1.0,-25,51)]
    // Separate static layers preserve the period break; keep build and hall as different visibility groups.
    batch(hall); batch(build)
    apply=(p,pull)=>{
      hall.visible=p>.51; build.visible=!hall.visible
      trowel.visible=p<.52;trowel.rotation.y=-.32+pull*.95
      c.mesh.visible=p>1.50&&p<4.55
      c.progress(Math.max(pull,T.MathUtils.clamp(p-2,0,1)))
      // Make the two real surfaces readable in the comparison; this is not a
      // projected texture or a replacement for the pairwise geometry check.
      const overlap=Math.max(0,1-Math.abs(p-3)*2)
      c.mesh.material.transparent=overlap>0
      c.mesh.material.depthWrite=overlap===0
      c.mesh.material.opacity=1-overlap*.42
      c.mesh.rotation.y=Math.PI*T.MathUtils.clamp(p-3,0,1)
      c.mesh.position.set(centerX+(1-T.MathUtils.clamp(p-2+pull,0,1))*.62,centerY,zPlane)
      papers.visible=p>3.65&&p<4.52
    }
    break
  }
  case 'wntv': {
    bg='#223448';light='#ffcb92'
    ground(a.soot)
    a.box(0,2.52,-5.3,18,7.0,.24,a.dye)
    for(const x of [-8,-6,-4,-2,0,2,4,6,8]) a.box(x,2.52,-5.10,.05,7.0,.06,a.oak)
    a.box(0,-.29,-1.5,17,.15,9,a.earth)
    a.box(-5.6,.17,-4.96,4.7,.8,.15,a.oak)
    a.box(5.3,.22,-.75,4.8,.17,2.7,a.oak)
    for(const x of [3.21,7.33])a.box(x,-.04,-.96,.24,.51,.24,a.oak)
    const tv=b.active(5.2,.47,-.65,live)
    const glass=television(b,tv)
    tv.rotation.y=-.22

    // Original interpretive equipment: camera body, stepped lens, viewfinder
    // and three legs, not a claim about WNTV's actual inventory.
    const studio=a.active(-5,0,-.2,stat)
    for(const [x,z] of [[-.74,.63],[.74,.63],[0,-.68]]) {
      a.rod(V(0,1.1,0),V(x,-.17,z),.055,.07,a.oak,studio)
      a.box(x,-.16,z,.18,.13,.22,a.soot,studio)
    }
    a.box(0,1.73,0,1.36,.88,1.0,a.soot,studio)
    a.box(0,1.72,.53,1.36,.88,.06,a.paper,studio)
    for(const [z,r,l] of [[.63,.26,.20],[.83,.19,.20],[1.00,.14,.11]]){
      const mount=a.mesh(new T.CylinderGeometry(r,r,l,28),a.soot,0,1.69,z,studio)
      mount.rotation.x=Math.PI/2
    }
    const lensMat=new T.MeshStandardMaterial({color:'#467882',roughness:.19,metalness:.5})
    a.mesh(new T.CircleGeometry(.112,26),lensMat,0,1.69,1.059,studio)
    a.box(.25,2.27,-.2,.34,.22,.47,a.soot,studio)
    a.box(.25,2.27,.04,.27,.15,.028,a.paper,studio)

    // Low control desk with real geometry, switch rows and three meter plates.
    const desk=a.active(.12,0,-2.4,stat)
    a.box(0,.45,0,3.6,1.28,1.21,a.oak,desk)
    a.box(0,1.12,.13,3.83,.23,1.54,a.soot,desk).rotation.x=-.11
    a.box(0,1.49,-.38,3.71,.68,.43,a.soot,desk)
    for(let i=0;i<3;i++){
      a.box((i-1)*1.05,1.56,-.15,.8,.40,.04,a.brass,desk)
      a.box((i-1)*1.05,1.56,-.12,.68,.33,.026,a.soot,desk)
      for(let j=0;j<6;j++)a.box((i-1)*1.05+(j-2.5)*.08,1.45+((j+i)%4)*.019,-.098,.046,.06+((j+i)%4)*.038,.015,a.paper,desk)
    }
    for(let i=0;i<12;i++){
      a.box((i-5.5)*.28,1.246,.35,.031,.035,.34,a.paper,desk)
      a.box((i-5.5)*.28,1.28,.26+rng()*.19,.12,.075,.09,i%3===0?a.red:a.brass,desk)
    }
    const spline=new T.CatmullRomCurve3([V(-5,1.92,-.62),V(-4,.92,-2.18),V(-1.4,1,-2.56),V(.12,1.7,-2.30),V(2.3,1.15,-2.62),V(4.14,1.78,-1.55),V(5.2,2.0,-.81)])
    const signalMat=new T.MeshBasicMaterial({color:'#efb76e',transparent:true,opacity:.7})
    const cable=a.mesh(new T.TubeGeometry(spline,64,.026,8,false),signalMat,0,0,0,live)
    const dot=b.mesh(new T.SphereGeometry(.095,14,10),new T.MeshBasicMaterial({color:'#fff1be'}),0,0,0,live)
    dot.visible=false;cable.visible=false
    const studioLight=new T.PointLight('#ffc287',6.2,9,2);studioLight.position.set(-4,4.75,1);group.add(studioLight)
    rigs=[rig(3.75,2.65,7.11,4.77,1.87,-.23,33),rig(5.95,2.20,4.54,4.87,1.92,-.15,32),rig(-1.6,4.98,10.3,1.02,1.28,-1.75,39)]
    trace={
      rigs:[rig(-5.46,2.55,5.44,-4.91,1.58,-.15,32),rig(-.14,2.94,5.51,.06,1.15,-2.01,33),rig(6.87,2.61,6.18,4.85,1.94,-.1,32)],
      apply(value){
        cable.visible=true;dot.visible=true
        dot.position.copy(spline.getPoint(value))
        glass.material.color.set('#829b92').lerp(new T.Color('#f8e4ad'),T.MathUtils.smoothstep(value,.58,.98))
      },
    }
    apply=(p,pull)=>{
      cable.visible=false;dot.visible=false
      tv.rotation.y=-.22+(p*.12+pull*.14)
      glass.material.color.set(p>.5?'#f2efdc':'#92a3a0')
    }
    break
  }
  case 'mbari': {
    bg='#635662';ground()
    a.box(0,.02,-3.6,15,.63,5.62,a.oak)
    for(let i=0;i<12;i++)a.box(-6+i*1.09,1.2,-6.5,.69,4.1,.2,i%4===0?a.red:a.earth)
    for(let j=0;j<3;j++)for(let i=0;i<5;i++)a.bench(-3.9+i*1.48,-.30,1.5+j*1.35,stat,true)
    const lectern=a.active(1.9,.4,-2.9)
    a.box(0,.99,0,2.7,.14,1.5,a.oak,lectern)
    for(const x of [-1.1,1.1])a.box(x,.46,0,.14,1.02,.91,a.oak,lectern)
    a.sheets(.47,1.075,0,lectern)
    a.box(-.62,1.12,.08,.88,.12,.51,a.dye,lectern)
    rigs=[rig(-4.1,1.72,7,0,1.02,-3.8,43),rig(3.05,2.60,3.1,1.85,1.55,-2.7),rig(-2,1.26,-2.7,-2.45,.36,3.3,43)]
    break
  }
  case 'cocoa': {
    bg='#758797';valley(a,stat,1965)
    a.box(0,-.35,0,18,.71,13,a.earth)
    a.box(.02,4.16,-1.32,3.1,8.39,2.95,a.pale)
    for(let x=0;x<6;x++)a.box(-1.27+x*.51,4.38,.17,.24,7.56,.049,a.soot)
    for(let y=0;y<20;y++)a.box(0,.56+y*.396,.222,3.22,.084,.141,a.paper)
    a.box(0,8.43,-.99,3.52,.39,3.14,a.paper)
    a.box(0,.41,.62,5.2,.76,2.16,a.earth)
    const plinth=a.active(-1.9,.20,3.89)
    a.box(0,0,0,1.9,.44,1.30,a.oak,plinth)
    const pod=b.active(-1.9,.62,3.9,live)
    const g=new T.SphereGeometry(.46,42,26)
    const p=g.attributes.position
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i), ridges=1+Math.sin(Math.atan2(z,x)*9)*.10
      p.setXYZ(i,x*ridges,y*1.91,z*ridges)
    }
    g.computeVertexNormals();b.mesh(g,b.red,0,.35,0,pod)
    pod.rotation.z=1.25
    a.sheets(3.0,.19,2.2)
    apply=p=>{pod.rotation.z=1.25-.37*p}
    rigs=[rig(-2.6,1.18,6.9,-1.9,.67,3.63),rig(6.8,2.0,12.2,.34,4.33,-1.2,46),rig(4.55,2.12,5.4,2.83,.31,2.15)]
    break
  }
  case 'water': {
    bg='#6b8992';light='#c3dceb';ground(a.earth)
    for(const [x,z] of [[-3.7,.8],[4.1,-1.2],[8,-6],[-8,-6]])a.house(x,-.27,z,3.9,3.2,2.12)
    a.box(0,-.26,-.54,1.0,.45,17,a.soot)
    for(const x of [-.65,.65])a.box(x,-.04,-.65,.30,.53,17,a.pale)
    const water=new T.MeshPhysicalMaterial({color:'#527f8f',roughness:.20,metalness:.44,clearcoat:1})
    a.box(0,-.012,-.65,1.01,.14,17,water)
    a.box(0,.33,-2.14,3.6,.21,1.05,a.pale)
    const path=new T.CatmullRomCurve3([V(-3.4,2.66,1.3),V(-2.56,1.94,1.43),V(-1.63,.42,1.35),V(-.1,.09,.93),V(0,.1,-3.2)])
    a.tube([V(-3.55,2.68,1.32),V(-2.61,1.93,1.48),V(-1.63,.38,1.36),V(-.1,.15,.93)],.035,water)
    const drop=b.mesh(new T.SphereGeometry(.086,18,16),new T.MeshBasicMaterial({color:'#c5e4ed'}),0,0,0,live)
    a.sheets(2.68,.1,-3.12)
    textile=cloth(false,3.7,2.3,[3.15,1.56,-2.71])
    live.add(textile.mesh)
    apply=p=>{
      drop.position.copy(path.getPoint(T.MathUtils.clamp(p/2,0,1)))
      textile!.mesh.visible=p>3.6;textile!.progress(.41)
    }
    rigs=[rig(1.9,3.16,7.2,-2.8,2.39,.85),rig(2.3,1.65,5.25,-.65,.42,1.03),
      rig(2.5,2.07,2.3,0,.55,-2.1),rig(5.1,2.55,.48,2.7,.50,-3.2),rig(4.9,2.1,1.31,3.0,1.42,-2.65)]
    break
  }
  }
  if(chapter!=='mapo') batch(stat)
  const scene=(rigs.length?rigs:[rig(0,3,10)]) // invalid links are handled server-side
  return {group,rigs:scene,apply,bg,light,cloth:textile,columns,trace}
}
