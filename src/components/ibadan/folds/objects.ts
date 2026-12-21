import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export function makeRandom(seed: number) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
}

export function texture(paint: (g: CanvasRenderingContext2D, size: number) => void, size = 256) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const g = canvas.getContext('2d')
  if (!g) throw new Error('Could not create the material texture')
  paint(g, size)
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

export function cottonTexture(motif: boolean) {
  return texture((g, s) => {
    const rng = makeRandom(583712)
    const img = g.createImageData(s, s)
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
      const grain = (rng() - 0.48) * 21 + Math.sin(x * 1.56) * 4 + Math.sin(y * 1.56) * 5
      const noise = Math.sin(y * 0.031 + Math.sin(x * 0.04)) * 7
      const i = (y * s + x) * 4
      img.data.set([24 + grain, 47 + grain + noise, 79 + grain + noise, 255], i)
    }
    g.putImageData(img, 0, 0)
    g.strokeStyle = '#b7c7bd'
    g.lineWidth = motif ? 2.5 : 1.35
    for (const x of [.25, .5, .75]) {
      if (motif) {
        g.beginPath(); g.moveTo(x*s, .2*s); g.lineTo(x*s, .8*s); g.stroke()
        for (const y of [.205, .32, .68, .795]) g.strokeRect(x*s-9, y*s-3,18,6)
      } else {
        for (let row = 0; row < 5; row++) {
          const y = (row*.15+.2)*s
          g.beginPath(); g.ellipse((x + (row % 2 ? .07 : 0))*s, y, 14, 7, -0.7, 0, 2*Math.PI); g.stroke()
          g.beginPath(); g.ellipse((x + (row % 2 ? .07 : 0))*s, y, 7, 3.5, -0.7, 0, 2*Math.PI); g.stroke()
        }
      }
    }
    g.globalAlpha = 0.62
    for (const y of [.10, .112, .875, .888]) {
      g.beginPath()
      for (let x = 0; x <= s; x += 2) g.lineTo(x, s*y + Math.sin(x*.057)*1.2)
      g.stroke()
    }
    for (let x = 10; x < s; x += 13) {
      g.beginPath(); g.moveTo(x,s*.905); g.lineTo(x+5,s*.928); g.lineTo(x+10,s*.905); g.stroke()
    }
  }, 512)
}

const mat = (color: string, extra?: T.MeshStandardMaterialParameters) =>
  new T.MeshStandardMaterial({color, roughness: .83, ...extra})

export function tools3d(root: T.Group) {
  const grain = texture((g,s) => {
    const noise = makeRandom(671)
    const px = g.createImageData(s,s)
    for(let y=0;y<s;y++) for(let x=0;x<s;x++){
      const c=218 + (noise()-.55)*39 + Math.sin(x*.23+Math.cos(y*.048))*10
      px.data.set([c,c,c,255],(y*s+x)*4)
    }
    g.putImageData(px,0,0)
  },128)
  const clay = mat('#a46142',{map:grain,bumpMap:grain,bumpScale:.11})
  const red = mat('#934831',{map:grain,roughness:.72})
  const soot = mat('#211d20',{map:grain})
  const earth = mat('#665144',{map:grain})
  const pale = mat('#cdb99a',{map:grain,bumpMap:grain,bumpScale:.05})
  const oak = mat('#654133',{map:grain,bumpMap:grain,bumpScale:.045})
  const brass = mat('#d9a15d',{metalness:.54,roughness:.33})
  const steel = mat('#b8c5d1',{metalness:.66,roughness:.27})
  const paper = mat('#e1cb9d',{map:grain,side:T.DoubleSide})
  const dye = mat('#26456a',{map:grain})
  const moss = mat('#718067',{map:grain})
  const olive = mat('#3e5247',{map:grain})
  const white = mat('#d6d5c3')
  const ink = new T.MeshBasicMaterial({color:'#3d302b'})
  const boxGeo = new T.BoxGeometry()
  const groups: T.Group[] = []
  const active = (x=0,y=0,z=0, parent:T.Group=root) => {
    const g=new T.Group(); g.position.set(x,y,z); parent.add(g); groups.push(g); return g
  }
  function mesh<M extends T.Material>(geo:T.BufferGeometry, material:M, x=0,y=0,z=0, parent:T.Group=root) {
    const m=new T.Mesh(geo,material); m.position.set(x,y,z); parent.add(m); return m
  }
  function box(x:number,y:number,z:number, width:number,height:number,depth:number, material:T.Material,parent:T.Group=root) {
    const b=mesh(boxGeo,material,x,y,z,parent); b.scale.set(width,height,depth); return b
  }
  function lathe(profile:number[][], material:T.Material, parent:T.Group, n=28) {
    return mesh(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),n),material,0,0,0,parent)
  }
  function rod(a:T.Vector3,b:T.Vector3,r1:number,r2:number, material:T.Material,parent:T.Group=root) {
    const d=b.clone().sub(a)
    const o=mesh(new T.CylinderGeometry(r2,r1,d.length(),9), material,0,0,0,parent)
    o.position.copy(a).lerp(b,.5); o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())
    return o
  }
  function tube(points:T.Vector3[], r:number, m:T.Material,parent:T.Group=root) {
    return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points), Math.max(12,2*points.length),r,7,false),m,0,0,0,parent)
  }
  function roof(x:number,y:number,z:number,w:number,d:number,h:number,parent:T.Group=root, matRoof=red){
    const r = new T.Shape()
    r.moveTo(-w/2,0); r.lineTo(-w*.08,h); r.lineTo(w*.08,h); r.lineTo(w/2,0); r.closePath()
    const geo=new T.ExtrudeGeometry(r,{depth:d,bevelEnabled:false})
    mesh(geo,matRoof,x,y,z-d/2,parent)
    // Four distinct seams catch grazing light instead of a uniformly flat block.
    for(const t of [-.37,-.11,.11,.37]) {
      const z0=z+d*t
      rod(new T.Vector3(x-w/2,y,z0),new T.Vector3(x-w*.08,y+h,z0),.022,.022,oak,parent)
      rod(new T.Vector3(x+w/2,y,z0),new T.Vector3(x+w*.08,y+h,z0),.022,.022,oak,parent)
    }
  }
  function house(x:number,y:number,z:number,w:number,d:number,h:number,parent:T.Group=root) {
    const g=active(x,y,z,parent)
    box(0,h*.43,0,w,h*.86,d,clay,g)
    box(0,h*.56,d*.507,w*.2,h*.54,.039,soot,g)
    box(-w*.32,h*.60,d*.507,w*.15,h*.17,.045,oak,g)
    box(w*.32,h*.60,d*.507,w*.15,h*.17,.045,oak,g)
    box(0,h*.1,d*.51,w*.26,h*.17,.24,pale,g)
    roof(0,h*.86,0,w*1.12,d*1.12,h*.41,g)
    return g
  }
  function tree(x:number,y:number,z:number,s:number,parent:T.Group=root){
    const g=active(x,y,z,parent); g.scale.setScalar(s)
    rod(new T.Vector3(0,0,0),new T.Vector3(.14,2.55,-.11),.31,.13,oak,g)
    const rng=makeRandom(72743)
    const canopy=new T.IcosahedronGeometry(1,2)
    for(let i=0;i<10;i++){
      const a=rng()*Math.PI*2, rad=.45+rng()*.95
      const ex=Math.sin(a)*rad, ez=Math.cos(a)*rad, sy=2.1+rng()*1.26
      rod(new T.Vector3(.10,1.43,0),new T.Vector3(ex,sy,ez),.09,.027,oak,g)
      const leaves=mesh(canopy,i%3===0?moss:olive,ex,sy+.22,ez,g)
      leaves.scale.set(.7+rng()*.45,.35+rng()*.46,.74+rng()*.55)
    }
    return g
  }
  function bench(x:number,y:number,z:number,parent:T.Group=root,chair=false){
    const group=active(x,y,z,parent), w=chair?.78:1.93
    box(0,.51,0,w,.13,.59,oak,group)
    for(const dx of [-1,1]) for(const dz of [-1,1]) box(dx*w*.39,.24,dz*.22,.09,.52,.09,oak,group)
    if(chair){
      for(const dx of [-1,1]) box(dx*.338,.86,-.24,.10,.76,.105,oak,group)
      for(const dy of [.83,1.04,1.22]) box(0,dy,-.25,.72,.12,.1,pale,group)
    }
    return group
  }
  function bundle(x:number,y:number,z:number,parent:T.Group=root, fabric=true) {
    const g=active(x,y,z,parent)
    for(let i=0;i<4;i++){
      const o=mesh(new T.CylinderGeometry(.23,.23,1.03,24),i%2?dye:paper,(i%2-.5)*.44,(Math.floor(i/2)+.5)*.40,0,g)
      o.rotation.x=Math.PI/2
      for(const t of [-.32,.32]){
        const tie=mesh(new T.TorusGeometry(.229,.016,6,24),oak,o.position.x,o.position.y,t,g)
        tie.rotation.z=.16
      }
    }
    if(!fabric) g.rotation.y=.45
    return g
  }
  function sheets(x:number,y:number,z:number,parent:T.Group=root, open=0) {
    const g=active(x,y,z,parent)
    g.rotation.y=open
    for(let leaf=0;leaf<3;leaf++){
      const o=box((leaf-1)*.06,leaf*.024,(leaf-1)*.047,2.38,.025,1.48,leaf===0?oak:paper,g)
      o.rotation.y=leaf*.037
    }
    for(let j=0;j<7;j++) for(let i=0;i<4;i++){
      if((i+j)%6===0) continue
      box(-.8+i*.46,.07,.49-j*.145,.24+(i%2)*.1,.002,.011,ink,g)
    }
    return g
  }
  function contours(x:number,y:number,z:number,parent:T.Group=root) {
    const g=active(x,y,z,parent)
    box(0,-.05,0,12,.20,7.5,paper,g)
    for(let i=0;i<7;i++){
      const ps=Array.from({length:38},(_,j)=>{
        const a=j/37*2*Math.PI
        return new T.Vector3(Math.cos(a)*(i*.47+.6)*(1+.12*Math.sin(a*3)),.12+(6-i)*.03,Math.sin(a)*(i*.31+.4))
      })
      tube(ps,.021,oak,g)
    }
    return g
  }
  return {grain,clay,red,soot,earth,pale,oak,brass,steel,paper,dye,moss,olive,white,ink,groups,active,mesh,box,lathe,rod,tube,roof,house,tree,bench,bundle,sheets,contours}
}

// Combine stationary archetypes by material, keeping moving controls as independent groups.
export function batch(root: T.Group) {
  root.updateMatrixWorld(true)
  const batches = new Map<T.Material, T.BufferGeometry[]>()
  const meshes: T.Mesh[] = []
  root.traverse((child) => {
    if (!(child instanceof T.Mesh) || Array.isArray(child.material) || child instanceof T.InstancedMesh || child.geometry.morphAttributes.position) return
    const original = child.geometry as T.BufferGeometry
    const g=original.index ? original.toNonIndexed() : original.clone()
    g.applyMatrix4(child.matrixWorld)
    if(!g.getAttribute('uv')) g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.getAttribute('position').count*2),2))
    for(const key of Object.keys(g.attributes)) if(!['position','normal','uv','color'].includes(key))g.deleteAttribute(key)
    const list=batches.get(child.material) ?? []
    list.push(g); batches.set(child.material,list); meshes.push(child)
  })
  const original=new Set<T.BufferGeometry>()
  for(const m of meshes){ original.add(m.geometry);m.removeFromParent() }
  for(const g of original)g.dispose()
  for(const [m, gs] of batches) {
    const geometry=mergeGeometries(gs)
    gs.forEach(g=>g.dispose())
    if(geometry)root.add(new T.Mesh(geometry,m))
  }
}
