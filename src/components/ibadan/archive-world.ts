import * as T from 'three'
import type { IbadanForm } from '@/data/ibadan'

import { rooms } from './archive-rooms'

const parabola = (x: number, z: number, s: number) => Math.exp(-(x * x + z * z) / s)
const terrain = (x: number, z: number, form: IbadanForm) => {
  const hill = form === 'mapo' ? 2.9 * parabola(x, z + 2, 28) : 0
  return (
    0.18 * Math.cos(x * 0.5) * Math.sin(z * 0.5) +
    0.46 * parabola(x + 6, z - 2, 25) +
    0.5 * parabola(x - 6, z + 4, 24) +
    hill
  )
}
const seed = (n: number) => {
  let x = n | 0
  return () => {
    x = (Math.imul(x, 1664525) + 1013904223) | 0
    return (x >>> 0) / 4294967296
  }
}
export function mountArchiveWorld(host: HTMLElement, onError: () => void) {
  const renderer = new T.WebGLRenderer({
    alpha: false,
    antialias: true,
    powerPreference: 'low-power',
  })
  const camera = new T.PerspectiveCamera(37, 1, 0.1, 100)
  const stage = new T.Scene()
  const group = new T.Group()
  stage.add(group)
  const fill = new T.HemisphereLight(0xd9c4cd, 0x3f2c51, 2.1)
  const sun = new T.DirectionalLight(0xffcb94, 2.7)
  const edge = new T.DirectionalLight(0xacbfff, 1.05)
  stage.add(fill, sun, edge)
  sun.position.set(-8, 14, 6)
  edge.position.set(7, 5, -9)
  renderer.outputColorSpace = T.SRGBColorSpace
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.13
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
  const canvas = renderer.domElement
  canvas.setAttribute('aria-hidden', 'true')
  host.append(canvas)
  let form: IbadanForm = 'landscape',
    shotIndex = -1,
    yaw = 0,
    pitch = 0,
    frame = 0,
    started = false,
    destroyed = false,
    paused = false
  let reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let anchors: HTMLElement[] = []
  const eye = new T.Vector3(),
    aim = new T.Vector3(),
    desiredEye = new T.Vector3(),
    desiredAim = new T.Vector3(),
    pin = new T.Vector3()
  let pointer: { x: number; y: number; id: number } | null = null
  const materials = new Map<string, T.MeshStandardMaterial>()
  const box = new T.BoxGeometry(1, 1, 1)
  const roof = new T.CylinderGeometry(0, 1, 1, 4, 1)
  roof.rotateY(Math.PI / 4)
  const cylinder = new T.CylinderGeometry(1, 1, 1, 10)
  const cap = new T.ConeGeometry(1, 1, 7)
  let loose: T.BufferGeometry[] = []
  let looseMaterials: T.Material[] = []
  const material = (color: string, wireframe = false) => {
    const key = color + String(wireframe)
    let m = materials.get(key)
    if (!m) {
      m = new T.MeshStandardMaterial({ color, roughness: 0.89, wireframe })
      materials.set(key, m)
    }
    return m
  }
  const object = (
    geo: T.BufferGeometry,
    col: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    angle = 0,
  ) => {
    const item = new T.Mesh(geo, material(col))
    item.position.set(x, y, z)
    item.scale.set(w, h, d)
    item.rotation.y = angle
    group.add(item)
    return item
  }
  const floor = (x: number, z: number) => terrain(x, z, form)
  const block = (
    x: number,
    z: number,
    w: number,
    h: number,
    d: number,
    col: string,
    level = 0,
    angle = 0,
  ) => object(box, col, x, floor(x, z) + level + h / 2, z, w, h, d, angle)
  const lay = (x: number, z: number, w: number, d: number, col: string, y = 0.035) =>
    block(x, z, w, 0.045, d, col, y)
  const branch = (x: number, z: number, scale: number) => {
    const y = floor(x, z)
    object(cylinder, '#4d3a32', x, y + scale * 0.47, z, 0.072, scale, 0.072)
    object(cap, '#474d42', x, y + scale * 0.96, z, scale * 0.41, scale * 0.94, scale * 0.4)
    object(cap, '#5f644b', x + 0.13, y + scale * 1.19, z, scale * 0.27, scale * 0.59, scale * 0.27)
  }
  const hut = (
    x: number,
    z: number,
    colour: string,
    w: number,
    d: number,
    h: number,
    angle: number,
    corrugated = false,
  ) => {
    const y = floor(x, z)
    object(box, colour, x, y + h / 2, z, w, h, d, angle)
    object(
      roof,
      corrugated ? '#794f4b' : '#824637',
      x,
      y + h + 0.23,
      z,
      w * 0.85,
      0.55,
      d * 0.85,
      angle,
    )
    const dx = Math.sin(angle),
      dz = Math.cos(angle)
    object(
      box,
      '#332a36',
      x + dx * d * 0.505,
      y + 0.31,
      z + dz * d * 0.505,
      w * 0.24,
      0.62,
      0.045,
      angle,
    )
  }
  const disposeRoom = () => {
    group.clear()
    for (const g of loose) g.dispose()
    loose = []
    looseMaterials.forEach((m) => m.dispose())
    looseMaterials = []
    for (const m of materials.values()) m.dispose()
    materials.clear()
  }
  const build = (next: IbadanForm, chapter: number) => {
    disposeRoom()
    form = next
    const r = rooms[form],
      rng = seed(7921 + chapter * 61)
    stage.background = new T.Color(r.fog)
    stage.fog = new T.FogExp2(r.fog, 0.022)
    sun.color.set(r.light)
    const slab = new T.CylinderGeometry(13, 13.15, 1.1, 12)
    loose.push(slab)
    object(slab, '#2d2633', 0, -0.94, 0, 1, 1, 1, Math.PI / 12)
    const ground = new T.PlaneGeometry(24, 24, 38, 38)
    ground.rotateX(-Math.PI / 2)
    loose.push(ground)
    const position = ground.getAttribute('position')
    for (let i = 0; i < position.count; i++) {
      const u = position.getX(i) / 12,
        v = position.getZ(i) / 12
      const x = 12.8 * u * Math.sqrt(1 - (v * v) / 2),
        z = 12.8 * v * Math.sqrt(1 - (u * u) / 2)
      position.setXYZ(i, x, terrain(x, z, form) - 0.065, z)
    }
    ground.computeVertexNormals()
    object(ground, r.land, 0, 0, 0, 1, 1, 1)
    // Fine concentric survey marks on the backdrop make the world read as an edition, not a game map.
    for (const radius of [13.4, 13.73, 14.5, 16, 18, 21, 24]) {
      const ring = new T.RingGeometry(radius, radius + 0.018, 96)
      ring.rotateX(-Math.PI / 2)
      loose.push(ring)
      const line = new T.Mesh(ring, material(radius === 14.5 ? r.accent : '#54424c'))
      line.position.y = -0.4
      group.add(line)
    }
    const field = new Float32Array(3 * 164)
    for (let i = 0; i < field.length; i += 3) {
      field[i] = (rng() - 0.5) * 42
      field[i + 1] = 0.24 + rng() * 11
      field[i + 2] = (rng() - 0.5) * 42
    }
    const specks = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(field, 3))
    const dust = new T.PointsMaterial({
      color: r.accent,
      size: 0.026,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    })
    group.add(new T.Points(specks, dust))
    loose.push(specks)
    looseMaterials.push(dust)
    const grid = new T.GridHelper(53, 27, '#776370', '#392f43')
    grid.position.y = -1.53
    group.add(grid)
    loose.push(grid.geometry)
    looseMaterials.push(grid.material)
    const early = ['landscape', 'arrival', 'compound', 'regional'].includes(form)
    const modern = [
      'school',
      'university',
      'broadcast',
      'mbari',
      'unrest',
      'tower',
      'city',
    ].includes(form)
    for (let i = 0; i < 74; i++) {
      const x = (rng() - 0.5) * 22,
        z = (rng() - 0.5) * 22
      const lane = Math.abs(x) < 2.2 || Math.abs(z) < 1.55
      const center = Math.abs(x) < 6.4 && Math.abs(z) < 5.1
      if (lane || center || (form === 'water' && Math.abs(x - Math.sin(z * 0.21) * 3) < 2.7))
        continue
      if (i % 3 === 0 || (early && i % 2 === 0)) branch(x, z, 0.95 + rng() * 1.35)
      else if (modern)
        block(x, z, 1 + rng(), 0.55 + rng() * 1.45, 1.05 + rng(), i % 3 === 1 ? r.clay : '#706878')
      else
        hut(
          x,
          z,
          i % 3 === 1 ? r.clay : '#8d6459',
          0.85 + rng() * 0.7,
          1 + rng() * 0.54,
          0.57 + rng() * 0.42,
          0.16 * (rng() - 0.5),
          form === 'mapo',
        )
    }
    for (let i = -9; i < 10; i++) {
      if (form === 'rail') {
        lay(0, i * 1.16, 2.45, 0.26, '#46383b')
        lay(-0.68, i * 1.16, 0.1, 1.2, '#e1b79f', 0.09)
        lay(0.68, i * 1.16, 0.1, 1.2, '#e1b79f', 0.09)
      } else if (form === 'water') {
        const x = Math.sin(i * 0.29) * 2.6
        lay(x, i * 1.18, 2.35, 1.48, '#247577', 0.01)
        if (i % 2 === 0) lay(x + 0.24, i * 1.18, 1.05, 0.032, '#88c8b7', 0.09)
      } else {
        const x = i * 1.13
        lay(x, Math.sin(x * 0.24) * 2.1 + 3, 1.36, 1.24, early ? '#9d6c50' : '#605054', 0.035)
      }
    }
    if (form === 'mapo') {
      const x = 0,
        z = -2.25,
        y = floor(x, z)
      object(box, '#a97c69', x, y + 0.14, z, 7.1, 0.35, 4.4)
      object(box, '#eac69d', x, y + 1.3, z - 0.35, 5.9, 2.25, 2.9)
      object(roof, '#855457', x, y + 2.63, z - 0.37, 4.3, 0.92, 2.22)
      object(box, '#e5c19c', x, y + 2.21, z + 1.4, 6.2, 0.45, 0.74)
      for (let j = -2; j <= 2; j++) {
        object(cylinder, '#f8d5a6', j * 1.06, y + 1.25, z + 1.51, 0.115, 1.7, 0.115)
        object(box, '#5b4553', j * 1.02, y + 1.45, z + 1.11, 0.34, 0.82, 0.04)
      }
      for (let step = 0; step < 8; step++)
        object(
          box,
          '#b99687',
          0,
          y - 0.055 - step * 0.11,
          z + 2.42 + step * 0.36,
          3.5 + step * 0.13,
          0.16,
          0.52,
        )
    } else if (form === 'broadcast') {
      block(-3, -1.6, 5.2, 2.45, 4.35, '#8d736b')
      block(-3, -1.6, 5.4, 0.15, 4.5, '#c9a78b', 2.47)
      const pos: [number, number][] = [
        [2.5, -1],
        [3.65, -1],
        [3.05, 0.12],
      ]
      for (const [x, z] of pos) block(x, z, 0.12, 7, 0.12, '#d8a780')
      for (let h = 0.5; h < 7; h += 0.69) block(3.05, -0.55, 1.25, 0.075, 1.1, '#bc8868', h)
      for (const rad of [2.3, 3.15, 4.25]) {
        const ring = new T.RingGeometry(rad, rad + 0.037, 64)
        ring.rotateX(-Math.PI / 2)
        loose.push(ring)
        object(ring, r.accent, 3.05, 5.5, -0.5, 1, 1, 1)
      }
    } else if (form === 'tower') {
      block(-1, -1, 4.3, 0.6, 3.5, '#8c7174')
      block(-1, -1, 2.45, 8.6, 2.18, '#e3c5a7', 0.63)
      for (let j = 0; j < 19; j++)
        for (const offset of [-0.76, -0.25, 0.25, 0.76])
          block(-1 + offset, 0.11, 0.26, 0.14, 0.14, '#44565e', 0.95 + j * 0.43)
      block(-1, -1, 2.52, 0.21, 2.21, r.accent, 9.22)
    } else if (form === 'rail') {
      block(-3, -2.2, 2.8, 1.85, 4.6, r.clay)
      block(-3, -2.2, 3.3, 0.27, 5.2, '#584957', 1.88)
      block(0, 1.4, 1.1, 0.9, 3.65, '#4e5658', 0.23)
      block(0, 2.2, 1.12, 0.72, 1.02, '#8c655c', 1.04)
      for (const z of [0.2, 1, 2, 2.74])
        for (const x of [-0.64, 0.64])
          object(cylinder, '#b19182', x, 0.42 + floor(x, z), z, 0.27, 0.15, 0.27).rotation.z =
            Math.PI / 2
    } else if (form === 'market' || form === 'mbari') {
      for (let j = 0; j < 7; j++) {
        const x = -4.8 + (j % 4) * 2.45,
          z = -2.55 + Math.floor(j / 4) * 3.7
        block(x, z, 1.39, 0.63, 0.83, '#624249')
        for (const o of [-0.73, 0.73]) block(x + o, z, 0.066, 1.64, 0.066, '#8e6157')
        block(x, z, 1.71, 0.14, 1.19, j % 2 ? r.accent : '#aa796e', 1.69, 0.13)
      }
    } else if (form === 'water') {
      for (let s = -2; s <= 2; s++) block(s * 0.54, 2.4, 0.57, 0.13, 1.1, '#af896f', 0.35)
      block(-2.9, -2.5, 1.38, 0.64, 1.06, r.clay)
    } else if (modern || form === 'treaty') {
      block(-3, -2, 3.9, 2.25, 2.9, r.clay)
      block(-3, -2, 4.08, 0.16, 3.22, r.accent, 2.27)
      for (let i = 0; i < 5; i++) block(-4.45 + i * 0.69, -0.49, 0.22, 1.04, 0.04, '#4c4556', 0.64)
      for (let i = 0; i < 4; i++) block(1.75 + i * 1.3, -1, 1.05, 1.2 + i * 0.18, 2, '#946f65')
    } else {
      for (const [x, z] of [
        [-4.4, -2],
        [-2.3, -3.4],
        [-4.6, 1],
        [3.1, -2],
        [4.5, 1.2],
        [1.75, -3.7],
      ])
        hut(x, z, r.clay, 1.66, 1.52, 1.05, (rng() - 0.5) * 1.15)
      for (let i = 0; i < 12; i++) block(-5.35 + i * 0.38, -0.68, 0.34, 0.43, 0.13, '#98735b')
      branch(-1, 2.75, 2.1)
    }
    // The pins are part of the spatial composition but remain real DOM buttons.
    stage.updateMatrixWorld(true)
  }
  const target = () => {
    const r = rooms[form]
    const active = r.sights[shotIndex]
    const at = active?.at ?? [0, form === 'mapo' ? 2.15 : 1.1, 0]
    const from = active?.from ?? [12.5, 10.3, 19.8]
    desiredAim.set(...at)
    const dx = from[0] - at[0],
      dz = from[2] - at[2]
    const dist =
      Math.hypot(dx, dz) * (host.clientWidth / Math.max(1, host.clientHeight) < 1.04 ? 1.16 : 1)
    const spin = Math.atan2(dx, dz) + yaw
    desiredEye.set(
      at[0] + Math.sin(spin) * dist,
      Math.max(0.98, from[1] + pitch),
      at[2] + Math.cos(spin) * dist,
    )
  }
  const render = () => {
    frame = 0
    if (destroyed || paused || document.hidden) return
    target()
    if (!started || reduced) {
      eye.copy(desiredEye)
      aim.copy(desiredAim)
      started = true
    } else {
      eye.lerp(desiredEye, 0.072)
      aim.lerp(desiredAim, 0.078)
    }
    camera.position.copy(eye)
    camera.lookAt(aim)
    camera.updateMatrixWorld()
    renderer.render(stage, camera)
    const room = rooms[form],
      w = host.clientWidth,
      h = host.clientHeight
    const positions = room.sights.map((s, i) => {
      const p =
        shotIndex === -1
          ? [
              [-6, 1.2, 4],
              [-2.5, 1.6, -2.2],
              [6, 1.2, 1],
            ][i]
          : s.at
      pin.set(p[0], p[1], p[2]).project(camera)
      return { x: ((1 + pin.x) * w) / 2, y: ((1 - pin.y) * h) / 2, z: pin.z }
    })
    for (const [i, el] of anchors.entries()) {
      const p = positions[i]
      if (!p) continue
      const visible =
        shotIndex === -1 &&
        p.z > -1 &&
        p.z < 1 &&
        p.x > 22 &&
        p.x < w - 22 &&
        p.y > 42 &&
        p.y < h - 32
      el.style.transform = `translate3d(${p.x}px,${p.y}px,0)`
      el.hidden = !visible
    }
    if (eye.distanceToSquared(desiredEye) > 0.001 || aim.distanceToSquared(desiredAim) > 0.001)
      wake()
  }
  function wake() {
    if (!frame && !destroyed && !paused && !document.hidden) frame = requestAnimationFrame(render)
  }
  const resize = () => {
    const w = Math.max(1, host.clientWidth),
      h = Math.max(1, host.clientHeight)
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    wake()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  const down = (e: PointerEvent) => {
    if (e.button !== 0) return
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY }
  }
  const move = (e: PointerEvent) => {
    if (pointer?.id !== e.pointerId) return
    const x = e.clientX - pointer.x,
      y = e.clientY - pointer.y
    if (!canvas.hasPointerCapture(e.pointerId) && Math.abs(x) < 6) return
    canvas.setPointerCapture(e.pointerId)
    yaw = T.MathUtils.clamp(yaw - x * 0.006, -1.3, 1.3)
    pitch = T.MathUtils.clamp(pitch + y * 0.025, -2.2, 4)
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY }
    host.dataset.camera = 'turned'
    wake()
  }
  const up = () => {
    pointer = null
  }
  const lost = (e: Event) => {
    e.preventDefault()
    paused = true
    onError()
  }
  const visibility = () => wake()
  const media = window.matchMedia('(prefers-reduced-motion: reduce)')
  const motion = () => {
    reduced = media.matches
    wake()
  }
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)
  canvas.addEventListener('webglcontextlost', lost)
  media.addEventListener('change', motion)
  document.addEventListener('visibilitychange', visibility)
  return {
    show(next: IbadanForm, chapter: number) {
      build(next, chapter)
      shotIndex = -1
      yaw = 0
      pitch = 0
      host.dataset.world = next
      host.dataset.camera = 'overview'
      resize()
    },
    seek(index: number) {
      shotIndex = index
      yaw = 0
      pitch = 0
      host.dataset.camera = index === -1 ? 'overview' : String(index + 1)
      wake()
    },
    turn(delta: number) {
      yaw = T.MathUtils.clamp(yaw + delta, -1.3, 1.3)
      host.dataset.camera = 'turned'
      wake()
    },
    pins(els: HTMLElement[]) {
      anchors = els
      wake()
    },
    dispose() {
      if (destroyed) return
      destroyed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      media.removeEventListener('change', motion)
      document.removeEventListener('visibilitychange', visibility)
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', up)
      canvas.removeEventListener('webglcontextlost', lost)
      disposeRoom()
      box.dispose()
      roof.dispose()
      cylinder.dispose()
      cap.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
