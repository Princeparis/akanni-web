import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { buildMapoDistrict } from '../mapo/mapo-world'
import { cloth } from '../folds/scenes'
import { clamp, eyeHeight, height, move, walkable } from './navigation'

type XYZ = [number, number, number]
const samples: { t: number; p: XYZ; target: XYZ }[] = [
  { t: 0, p: [0, 1.55, 37], target: [0, 8.4, 2] },
  { t: 0.16, p: [-0.85, 1.55, 29.9], target: [0.1, 5.35, 13] },
  { t: 0.28, p: [0, 1.65, 25.55], target: [0, 8.7, 6] },
  { t: 0.54, p: [0, 5.4, 17.6], target: [0, 10, 5] },
  { t: 0.71, p: [0, 7.87, 10], target: [-2.4, 9, 4.4] },
  { t: 0.8, p: [-1.4, 8.045, 7.4], target: [-8.94, 7.9, 5.75] },
  { t: 0.89, p: [-5.25, 8.045, 6.95], target: [-13.7, 8.25, 6.7] },
  { t: 1, p: [-5.55, 8.045, 7.38], target: [-5.55, 3.8, 51] },
]
const gFrom = new T.Vector3(),
  gTo = new T.Vector3(),
  dFrom = new T.Vector3(),
  dTo = new T.Vector3()
const aFrom = new T.Quaternion(),
  aTo = new T.Quaternion(),
  rotView = new T.Matrix4()
const up = new T.Vector3(0, 1, 0)
const smooth = (p: number) => p * p * (3 - 2 * p)
function guided(t: number, out: T.Vector3, rot: T.Quaternion) {
  const i = Math.min(samples.length - 2, Math.max(0, samples.findIndex((s) => s.t >= t) - 1))
  const a = samples[i],
    b = samples[i + 1],
    d = clamp((t - a.t) / (b.t - a.t), 0, 1)
  gFrom.set(...a.p)
  gTo.set(...b.p)
  out.copy(gFrom).lerp(gTo, d)
  // Street stays grounded, stair rise follows the same geometry; ease the view independently.
  if (out.z > 10.38)
    out.y = Math.max(
      eyeHeight - 0.205,
      6.25 * clamp((25.46 - out.z) / (25.46 - 10.38), 0, 1) + eyeHeight - 0.06,
    )
  dFrom.set(...a.target)
  dTo.set(...b.target)
  aFrom.setFromRotationMatrix(rotView.lookAt(gFrom, dFrom, up))
  aTo.setFromRotationMatrix(rotView.lookAt(gTo, dTo, up))
  rot.copy(aFrom).slerp(aTo, smooth(d))
}

function consolidate(root: T.Group) {
  type Set = { m: T.Material; cast: boolean; receive: boolean; geo: T.BufferGeometry[] }
  const batches = new Map<string, Set>()
  const removed: T.Mesh[] = []
  const originals = new Set<T.BufferGeometry>()
  root.updateMatrixWorld(true)
  root.traverse((o) => {
    if (
      !(o instanceof T.Mesh) ||
      Array.isArray(o.material) ||
      o.material.transparent ||
      o instanceof T.InstancedMesh
    )
      return
    const geo = (
      o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
    ) as T.BufferGeometry
    geo.applyMatrix4(o.matrixWorld)
    const a = Object.keys(geo.attributes).sort().join('/')
    const key = [o.material.uuid, o.castShadow, o.receiveShadow, a].join('-')
    const group: Set = batches.get(key) ?? {
      m: o.material,
      cast: o.castShadow,
      receive: o.receiveShadow,
      geo: [],
    }
    group.geo.push(geo)
    batches.set(key, group)
    originals.add(o.geometry)
    removed.push(o)
  })
  removed.forEach((o) => o.removeFromParent())
  originals.forEach((g) => g.dispose())
  for (const b of batches.values()) {
    const geo = mergeGeometries(b.geo)
    b.geo.forEach((g) => g.dispose())
    if (!geo) continue
    const m = new T.Mesh(geo, b.m)
    m.castShadow = b.cast
    m.receiveShadow = b.receive
    root.add(m)
  }
}

export function mountWalk(
  host: HTMLElement,
  onFailure: () => void,
  onNearby: (value: boolean) => void,
) {
  const compact = matchMedia('(max-width: 820px), (pointer: coarse)').matches
  const renderer = new T.WebGLRenderer({ antialias: !compact, powerPreference: 'high-performance' })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(57, 1, 0.1, 430)
  scene.background = new T.Color('#eabb86')
  scene.fog = new T.FogExp2('#bb9a77', 0.0082)
  renderer.outputColorSpace = T.SRGBColorSpace
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, compact ? 1.04 : 1.35))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  const hemi = new T.HemisphereLight('#c9e0ff', '#8e6249', 1.7)
  const sun = new T.DirectionalLight('#ffd28b', 3.05)
  sun.position.set(-27, 37, 32)
  sun.target.position.set(0, 5, 12)
  sun.castShadow = true
  sun.shadow.mapSize.set(compact ? 768 : 1024, compact ? 768 : 1024)
  Object.assign(sun.shadow.camera, {
    left: -34,
    right: 34,
    top: 30,
    bottom: -36,
    near: 1,
    far: 100,
  })
  sun.shadow.normalBias = 0.064
  sun.shadow.bias = -0.00034
  scene.add(hemi, sun, sun.target)
  const district = buildMapoDistrict(scene, compact)
  consolidate(district)
  // A provisional interpretive textile, not a reproduced maker's wrapper.
  const object = cloth(true, 2.36, 1.64, [-8.94, 7.78, 5.72])
  object.mesh.rotation.y = -0.18
  object.progress(0.44)
  scene.add(object.mesh)
  const wood = new T.MeshStandardMaterial({ color: '#654a37', roughness: 0.69 })
  const rail = new T.BoxGeometry(0.09, 2.4, 0.095)
  for (const x of [-10.14, -7.74]) {
    const post = new T.Mesh(rail, wood)
    post.position.set(x, 7.55, 5.6)
    scene.add(post)
  }
  const bar = new T.Mesh(new T.BoxGeometry(2.5, 0.095, 0.097), wood)
  bar.position.set(-8.94, 8.58, 5.6)
  scene.add(bar)
  const canvas = renderer.domElement
  canvas.setAttribute('aria-hidden', 'true')
  host.append(canvas)
  const direction = new T.Vector3(),
    ground = new T.Vector3(),
    pose = new T.Vector3(),
    rot = new T.Quaternion()
  const way = new T.Vector3(),
    ndc = new T.Vector2(),
    ray = new T.Raycaster(),
    e = new T.Euler(0, 0, 0, 'YXZ')
  let p = 0,
    to = 0,
    frame = 0,
    last = 0,
    visible = true,
    disposed = false,
    explore = false
  let yaw = 0,
    pitch = 0,
    desiredY = 1.52,
    rejoin = false,
    low = compact,
    proxyMoving = false
  let destination: { x: number; z: number } | undefined
  const keys = new Set<string>()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const candidate = new T.Vector3()
  const trial = new T.Quaternion()
  const allowed = new Set(['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'])
  const durations: number[] = []
  let nearby = false
  const nowActive = () => explore && (keys.size > 0 || !!destination)
  guided(0, camera.position, camera.quaternion)
  function frameLater() {
    if (!frame && !disposed && visible && !document.hidden) frame = requestAnimationFrame(update)
  }
  function draw() {
    renderer.render(scene, camera)
    host.dataset.position = [camera.position.x, camera.position.y, camera.position.z]
      .map((n) => n.toFixed(3))
      .join(',')
    host.dataset.calls = String(renderer.info.render.calls)
    host.dataset.triangles = String(renderer.info.render.triangles)
    host.dataset.quality = low ? 'lighter' : 'standard'
    const d = camera.position.distanceToSquared(object.mesh.position)
    const current = d < 22
    if (current !== nearby) {
      nearby = current
      onNearby(nearby)
    }
  }
  function update(time: number) {
    frame = 0
    if (disposed || !visible || document.hidden) return
    const raw = last ? time - last : 16.7,
      dt = Math.min(0.042, raw / 1000)
    last = time
    if (explore) {
      const old = camera.position
      let dx = 0,
        dz = 0
      if (destination) {
        dx = destination.x - old.x
        dz = destination.z - old.z
        const dist = Math.hypot(dx, dz)
        if (dist < 0.2) {
          destination = undefined
          dx = 0
          dz = 0
        } else {
          const s = Math.min(dist, dt * 6.7) / dist
          dx *= s
          dz *= s
        }
      }
      if (keys.size) {
        const f =
          Number(keys.has('w') || keys.has('arrowup')) -
          Number(keys.has('s') || keys.has('arrowdown'))
        const r =
          Number(keys.has('d') || keys.has('arrowright')) -
          Number(keys.has('a') || keys.has('arrowleft'))
        const mag = Math.max(1, Math.hypot(f, r))
        dx = ((Math.cos(yaw) * r - Math.sin(yaw) * f) * dt * 5.0) / mag
        dz = ((-Math.sin(yaw) * r - Math.cos(yaw) * f) * dt * 5.0) / mag
      }
      if (dx || dz) {
        const step = move(old, dx, dz)
        if (destination && Math.hypot(step.x - old.x, step.z - old.z) < 0.001)
          destination = undefined
        camera.position.x = step.x
        camera.position.z = step.z
      }
      desiredY = height(camera.position.z) + eyeHeight
      camera.position.y = T.MathUtils.damp(camera.position.y, desiredY, 18, dt)
      camera.quaternion.setFromEuler(e.set(pitch, yaw, 0, 'YXZ'))
    } else {
      p = reduced.matches ? to : T.MathUtils.damp(p, to, 17, dt)
      if (Math.abs(p - to) < 0.00045) p = to
      guided(p, pose, rot)
      if (rejoin) {
        if (reduced.matches) {
          camera.position.copy(pose)
          camera.quaternion.copy(rot)
          rejoin = false
        } else {
          camera.position.lerp(pose, 1 - Math.exp(-dt * 9))
          camera.quaternion.slerp(rot, 1 - Math.exp(-dt * 9))
          if (camera.position.distanceTo(pose) < 0.04 && camera.quaternion.angleTo(rot) < 0.025)
            rejoin = false
        }
      } else {
        camera.position.copy(pose)
        camera.quaternion.copy(rot)
      }
    }
    draw()
    const moving =
      nowActive() ||
      (!explore && (p !== to || rejoin)) ||
      (explore && Math.abs(camera.position.y - desiredY) > 0.017)
    if (moving && proxyMoving && raw < 240) {
      durations.push(raw)
      if (durations.length > 100) durations.shift()
      if (durations.length % 15 === 0) {
        const sorted = durations.slice().sort((a, b) => a - b)
        host.dataset.frameP95 = sorted[Math.floor(sorted.length * 0.95)].toFixed(1)
      }
    }
    proxyMoving = moving
    if (moving) frameLater()
    else last = 0
  }
  function resize() {
    const { width, height } = host.getBoundingClientRect()
    if (!width || !height) return
    camera.aspect = width / height
    camera.fov = width / height < 0.9 ? 69 : 56
    camera.updateProjectionMatrix()
    renderer.setSize(width, height, false)
    renderer.shadowMap.needsUpdate = true
    frameLater()
  }
  function scroll(progress: number) {
    to = clamp(progress, 0, 1)
    if (!explore) frameLater()
  }
  function begin() {
    explore = true
    rejoin = false
    destination = undefined
    keys.clear()
    e.setFromQuaternion(camera.quaternion, 'YXZ')
    yaw = e.y
    pitch = clamp(e.x, -1.12, 1.12)
    frameLater()
  }
  function nearest(): number {
    let dist = Infinity,
      found = p
    for (let i = 0; i <= 180; i++) {
      const t = i / 180
      guided(t, candidate, trial)
      const d = camera.position.distanceToSquared(candidate)
      if (d < dist) {
        dist = d
        found = t
      }
    }
    return found
  }
  function follow(t: number) {
    explore = false
    destination = undefined
    keys.clear()
    p = to = t
    rejoin = true
    frameLater()
  }
  function turn(dx: number, dy: number) {
    if (!explore) return
    destination = undefined
    yaw -= dx * 0.004
    pitch = clamp(pitch - dy * 0.003, -1.12, 1.12)
    frameLater()
  }
  function tap(x: number, y: number) {
    if (!explore) return
    const r = canvas.getBoundingClientRect()
    ndc.set(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2)
    ray.setFromCamera(ndc, camera)
    if (ray.ray.direction.y > -0.07) return
    let last = Infinity,
      didHit = false
    for (let i = 1; i < 20; i += 0.2) {
      ray.ray.at(i, ground)
      const n = ground.y - height(ground.z)
      if (last > 0 && n <= 0) {
        didHit = true
        break
      }
      last = n
    }
    if (!didHit || !walkable(ground.x, ground.z)) return
    // This short tap target must have an unobstructed straight walking line.
    for (let j = 1; j <= 20; j++) {
      way.copy(camera.position).lerp(ground, j / 20)
      if (!walkable(way.x, way.z)) return
    }
    destination = { x: ground.x, z: ground.z }
    // Reorient toward the chosen ground point without tilting the horizon.
    direction.copy(ground).sub(camera.position)
    yaw = Math.atan2(-direction.x, -direction.z)
    frameLater()
  }
  function key(value: string, down: boolean) {
    const k = value.toLowerCase()
    if (!explore || !allowed.has(k)) return false
    if (down) {
      keys.add(k)
      destination = undefined
    } else keys.delete(k)
    frameLater()
    return true
  }
  function stop() {
    keys.clear()
    destination = undefined
  }
  function seen() {
    if (document.hidden) {
      stop()
      cancelAnimationFrame(frame)
      frame = 0
    } else frameLater()
  }
  function interrupted(ev: Event) {
    ev.preventDefault()
    onFailure()
  }
  const observer = new ResizeObserver(resize)
  const intersection = new IntersectionObserver(([it]) => {
    visible = it.isIntersecting
    if (visible) frameLater()
    else {
      last = 0
      cancelAnimationFrame(frame)
      frame = 0
    }
  })
  observer.observe(host)
  intersection.observe(host)
  document.addEventListener('visibilitychange', seen)
  canvas.addEventListener('webglcontextlost', interrupted)
  resize()
  return {
    scroll,
    begin,
    nearest,
    follow,
    turn,
    tap,
    key,
    stop,
    quality(value: boolean) {
      low = value
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, value ? 0.84 : 1.35))
      resize()
    },
    inspect(show: boolean) {
      object.progress(show ? 0.91 : 0.44)
      object.mesh.rotation.y = show ? Math.PI - 0.18 : -0.18
      frameLater()
    },
    destroy() {
      disposed = true
      observer.disconnect()
      intersection.disconnect()
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', seen)
      canvas.removeEventListener('webglcontextlost', interrupted)
      const gs = new Set<T.BufferGeometry>(),
        ms = new Set<T.Material>(),
        ts = new Set<T.Texture>()
      scene.traverse((o) => {
        if (!(o instanceof T.Mesh)) return
        gs.add(o.geometry)
        if (o instanceof T.InstancedMesh) o.dispose()
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
          ms.add(m)
          for (const t of Object.values(m)) if (t instanceof T.Texture) ts.add(t)
        }
      })
      gs.forEach((x) => x.dispose())
      ms.forEach((x) => x.dispose())
      ts.forEach((x) => x.dispose())
      sun.shadow.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
