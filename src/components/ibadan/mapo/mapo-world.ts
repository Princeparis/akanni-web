import * as T from 'three'

type XYZ = [number, number, number]
type Rig = { position: XYZ; target: XYZ; fov: number }
const shots: Rig[] = [
  { position: [19, 2.65, 39], target: [0, 10.9, 0], fov: 48 },
  { position: [-17, 8.65, 7.15], target: [9, 8.7, 8.3], fov: 54 },
  { position: [-12.67, 9.16, 6.8], target: [-8.2, 1.4, 84], fov: 51 },
]
const approach: Rig[] = [
  shots[0],
  { position: [9, 2.35, 31], target: [0, 10, 1], fov: 47 },
  { position: [0.15, 4.2, 21], target: [0, 8.1, 3], fov: 46 },
  { position: [0, 8.45, 10.4], target: [-6, 8.55, 4], fov: 51 },
  { position: [-7.3, 8.55, 7], target: [6, 8.55, 7], fov: 53 },
  shots[1],
]
const overlook: Rig[] = [
  shots[1],
  { position: [-15.2, 8.8, 7.45], target: [-4, 8.7, 14], fov: 53 },
  { position: [-14.3, 8.95, 7.5], target: [-3, 4.9, 39], fov: 52 },
  shots[2],
]

function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0
    return (seed >>> 0) / 4294967296
  }
}
const clamp = T.MathUtils.clamp
const sm = T.MathUtils.smoothstep
const vec = (p: XYZ) => new T.Vector3(...p)
const plateau = 6.25
const hill = (x: number, z: number, cx: number, cz: number, span: number, height: number) =>
  height * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / span)

function earth(x: number, z: number) {
  const city =
    -3.8 +
    Math.sin(x * 0.046 + z * 0.012) * 1.55 +
    Math.sin(z * 0.044 - x * 0.019) * 1.3 +
    hill(x, z, -92, 105, 1620, 6.5) +
    hill(x, z, 106, 114, 2600, 7.9) +
    hill(x, z, -123, 211, 5600, 19) +
    hill(x, z, 122, 200, 5100, 20) +
    hill(x, z, 14, 281, 5700, 18)
  const weight = (1 - sm(Math.abs(x), 31, 64)) * (1 - sm(z, 31, 61)) * sm(z, -38, -24)
  const site = T.MathUtils.lerp(plateau - 0.21, -0.32, sm(z, 7, 25))
  return T.MathUtils.lerp(city, site, weight)
}

function meshScene(scene: T.Scene | T.Group, mobile: boolean, walkLod = false) {
  const rng = random(2831929)
  const geoBox = new T.BoxGeometry(1, 1, 1)
  const m = (color: number, map?: T.Texture, bump = 0) =>
    new T.MeshStandardMaterial({
      color,
      ...(map ? { map } : {}),
      ...(bump && map ? { bumpMap: map, bumpScale: bump } : {}),
      roughness: 0.93,
    })

  function texture(kind: 'plaster' | 'roof' | 'stone' | 'road') {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const g = c.getContext('2d')!
    const p = g.createImageData(256, 256)
    const r = random(912 + kind.length)
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const plate =
          Math.sin(x * 0.042 + Math.sin(y * 0.082)) * 13 + Math.sin(x * 0.17 - y * 0.095) * 5
        const rib = kind === 'roof' ? Math.sin((x * Math.PI) / 4) * 24 : 0
        const value = Math.min(
          255,
          224 + plate + rib + (r() - 0.55) * (kind === 'plaster' ? 30 : 46),
        )
        const i = (y * 256 + x) * 4
        p.data[i] = p.data[i + 1] = p.data[i + 2] = value
        p.data[i + 3] = 255
      }
    }
    g.putImageData(p, 0, 0)
    if (kind === 'stone') {
      g.fillStyle = '#b9ab9b'
      g.fillRect(0, 0, 256, 256)
      for (let j = 0; j < 11; j++)
        for (let i = -1; i < 8; i++) {
          g.fillStyle = ['#b9b2a2', '#c6beac', '#aca693', '#bfb7a6'][Math.floor(r() * 4)]
          const x = i * 38 + (j % 2) * 19,
            y = j * 24
          g.fillRect(x + 1, y + 1, 36, 22)
          for (let fleck = 0; fleck < 18; fleck++) {
            g.fillStyle = fleck % 2 ? '#5d574033' : '#fff3d82c'
            g.fillRect(x + 2 + r() * 33, y + 2 + r() * 19, 0.8 + r() * 2, 0.7 + r() * 1.5)
          }
          g.fillStyle = 'rgba(255,255,255,.15)'
          g.fillRect(x + 2, y + 2, 33, 2)
        }
    }
    if (kind === 'road') {
      for (let i = 0; i < 48; i++) {
        g.fillStyle = i % 3 ? 'rgba(76,71,61,.10)' : 'rgba(255,248,230,.15)'
        g.fillRect(r() * 256, r() * 256, 2 + r() * 7, 1 + r() * 2)
      }
    }
    const tex = new T.CanvasTexture(c)
    tex.wrapS = tex.wrapT = T.RepeatWrapping
    tex.anisotropy = 4
    tex.colorSpace = T.SRGBColorSpace
    return tex
  }

  const plasterMap = texture('plaster')
  const roofMap = texture('roof')
  const stoneMap = texture('stone')
  const roadMap = texture('road')
  const plaster = m(0xe4cbab, plasterMap, 0.03)
  const limestone = m(0xf3ddbe, plasterMap, 0.024)
  const pale = m(0xf0d3ae, plasterMap)
  const trim = m(0x998274, stoneMap, 0.07)
  const stone = m(0x918372, stoneMap, 0.12)
  const earthStone = m(0xa28161, stoneMap, 0.09)
  const clay = m(0x92523c, roofMap, 0.035)
  const brown = m(0x46352d, plasterMap)
  const shadow = m(0x463b31, plasterMap)
  const glass = m(0x51483a, plasterMap)
  const road = m(0x9e8872, roadMap, 0.055)
  const ledge = m(0xdfbf94, stoneMap, 0.035)
  const floor = m(0xd0ab82, stoneMap, 0.06)

  function add(g: T.BufferGeometry, mat: T.Material, x: number, y: number, z: number, cast = true) {
    const o = new T.Mesh(g, mat)
    o.position.set(x, y, z)
    o.castShadow = cast
    o.receiveShadow = true
    scene.add(o)
    return o
  }
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    mat: T.Material,
    cast = true,
  ) {
    // World-sized UVs on retaining stone and the veranda floor prevent a
    // single mortar pattern stretching into stripes across the entire span.
    if (
      ([stone, earthStone, trim, floor, ledge, road] as T.Material[]).includes(mat) &&
      Math.max(w, d) > 3.5
    ) {
      const geometry = new T.BoxGeometry(w, h, d)
      const uv = geometry.attributes.uv
      const period = mat === road ? 6.3 : mat === floor ? 4.2 : 3.2
      for (let i = 0; i < uv.count; i++) {
        const face = Math.floor(i / 4)
        const u = face < 2 ? d : w,
          v = face === 2 || face === 3 ? d : h
        uv.setXY(i, (uv.getX(i) * u) / period, (uv.getY(i) * v) / period)
      }
      return add(geometry, mat, x, y, z, cast)
    }
    const o = add(geoBox, mat, x, y, z, cast)
    o.scale.set(w, h, d)
    return o
  }

  const terrainSegments = walkLod ? (mobile ? 72 : 96) : mobile ? 94 : 144
  const land = new T.PlaneGeometry(650, 650, terrainSegments, terrainSegments)
  land.rotateX(-Math.PI / 2)
  land.translate(0, 0, 107)
  const lp = land.attributes.position
  const colors = []
  for (let i = 0; i < lp.count; i++) {
    const x = lp.getX(i),
      z = lp.getZ(i)
    const height = earth(x, z)
    lp.setY(i, height)
    const tea = 0.52 + Math.sin(x * 0.087) * Math.sin(z * 0.076) * 0.16 + (rng() - 0.5) * 0.19
    const c = new T.Color(0x6e6648).lerp(new T.Color(0xc49969), tea)
    colors.push(c.r, c.g, c.b)
  }
  land.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  land.computeVertexNormals()
  add(land, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), 0, 0, 0, false)

  // Projecting central portico, tall stair plinth, lower arched wings.
  box(0, plateau - 0.18, -3, 49, 0.36, 30, floor)
  box(0, plateau + 4.32, -5.5, 43.5, 8.62, 12, plaster)
  box(0, plateau + 0.34, 2.82, 43.5, 0.68, 4.9, trim)
  box(0, plateau + 0.02, 7.3, 43.6, 0.33, 3.15, floor)
  box(0, plateau + 8.64, -4.8, 45, 0.44, 13.9, ledge)
  box(0, plateau + 8.99, -4.8, 44.2, 0.29, 12.5, clay)
  box(0, plateau + 6.32, 6.65, 22.9, 0.47, 5.65, shadow)
  box(0, plateau + 6.71, 6.72, 24.3, 0.54, 5.75, plaster)
  box(0, plateau + 7.08, 6.72, 24.8, 0.26, 5.99, limestone)
  box(0, plateau + 7.34, 6.64, 23.9, 0.22, 5.44, ledge)
  box(0, plateau + 8.2, 2.9, 22.6, 2.28, 1.68, plaster)
  box(0, plateau + 9.18, 3, 23.4, 0.25, 1.8, limestone)
  function gable(width: number, height: number, depth: number) {
    const shape = new T.Shape()
    shape.moveTo(-width / 2, 0)
    shape.lineTo(0, height)
    shape.lineTo(width / 2, 0)
    shape.closePath()
    return new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false })
  }
  add(gable(14.8, 1.59, 1.63), plaster, 0, plateau + 9.28, 2)
  for (const side of [-1, 1]) {
    const cap = box(side * 3.77, plateau + 10.06, 3.03, 7.92, 0.26, 2.01, ledge)
    cap.rotation.z = side * -0.21
  }
  const clock = add(new T.CylinderGeometry(0.72, 0.72, 0.11, 36), pale, 0, plateau + 9.1, 3.84)
  clock.rotation.x = Math.PI / 2
  const rim = add(new T.TorusGeometry(0.69, 0.062, 6, 34), trim, 0, plateau + 9.1, 3.94)
  rim.castShadow = false
  const hand = box(-0.1, plateau + 9.04, 3.955, 0.045, 0.38, 0.038, brown)
  hand.rotation.z = -1.25
  box(0, plateau + 9.24, 3.96, 0.055, 0.36, 0.038, brown)

  function column(x: number, z: number, y: number, height: number, radius: number) {
    box(x, y + 0.23, z, radius * 3.2, 0.46, radius * 3.2, limestone)
    add(new T.CylinderGeometry(radius * 1.17, radius * 1.28, 0.22, 22), ledge, x, y + 0.54, z)
    const profile = [
      [0.63, 0.65],
      [0.56, 0.84],
      [0.52, 1.12],
      [0.48, height * 0.37],
      [0.42, height * 0.72],
      [0.41, height - 0.72],
      [0.51, height - 0.56],
      [0.67, height - 0.34],
      [0.72, height - 0.18],
    ].map(([r, h]) => new T.Vector2((r * radius) / 0.55, h))
    add(new T.LatheGeometry(profile, mobile ? 18 : 30), limestone, x, y, z)
    box(x, y + height - 0.047, z, radius * 2.86, 0.23, radius * 2.86, limestone)
  }
  for (const x of [-11.2, -7.55, -3.75, 3.75, 7.55, 11.2])
    column(x, 8.88, plateau + 0.18, 6.0, 0.54)

  function arch(w: number, h: number) {
    const s = new T.Shape()
    const r = w / 2
    s.moveTo(-r, 0)
    s.lineTo(r, 0)
    s.lineTo(r, h - r)
    s.absarc(0, h - r, r, 0, Math.PI, false)
    s.lineTo(-r, 0)
    return s
  }
  function archRing(w: number, h: number, thick: number, d: number) {
    const s = arch(w, h)
    const r = w / 2 - thick
    const hole = new T.Path()
    hole.moveTo(-r, thick)
    hole.lineTo(r, thick)
    hole.lineTo(r, h - w / 2)
    hole.absarc(0, h - w / 2, r, 0, Math.PI, false)
    hole.lineTo(-r, thick)
    s.holes.push(hole)
    return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 14 })
  }
  function archWindow(x: number, y: number, z: number, w: number, h: number) {
    add(new T.ShapeGeometry(arch(w, h)), shadow, x, y, z + 0.014, false)
    add(archRing(w + 0.34, h + 0.23, 0.17, 0.21), ledge, x, y - 0.1, z)
    add(new T.ShapeGeometry(arch(w * 0.72, h * 0.87)), glass, x, y + 0.13, z + 0.027, false)
    box(x, y - 0.11, z + 0.14, w + 0.32, 0.19, 0.46, limestone)
    box(x, y + h * 0.43, z + 0.062, 0.06, h * 0.81, 0.045, brown, false)
    for (const j of [0.23, 0.48, 0.66])
      box(x, y + j * h, z + 0.063, w * 0.73, 0.054, 0.05, brown, false)
  }
  for (const sign of [-1, 1]) {
    const x = sign * 17.2
    box(x, plateau + 4.64, 3.3, 9.1, 0.32, 3.03, pale)
    box(x, plateau + 4.87, 3.34, 9.45, 0.2, 3.23, trim)
    box(x, plateau + 0.79, 3.33, 9.1, 1.39, 2.91, plaster)
    box(x, plateau + 2.83, 1.24, 9.1, 3.75, 0.94, plaster)
    box(x, plateau + 0.21, 3.82, 9.45, 0.23, 2.18, ledge)
    for (const delta of [-2.87, 0, 2.87]) archWindow(x + delta, plateau + 1.25, 1.72, 2.11, 3.01)
    for (const delta of [-4.42, -1.46, 1.46, 4.42])
      box(x + delta, plateau + 2.75, 3.64, 0.24, 3.88, 0.43, plaster)
  }
  box(0, plateau + 3.04, 0.68, 24.4, 5.93, 0.97, plaster)
  for (const x of [-9, -6.05, 0, 6.05, 9])
    archWindow(x, plateau + 0.44, 1.17, x === 0 ? 3.15 : 1.92, x === 0 ? 4.73 : 3.7)

  function archGate() {
    const radius = 3.25,
      half = 2.9,
      bottom = 0.99
    const top = 3.4
    const s = new T.Shape()
    s.moveTo(-half, bottom)
    s.quadraticCurveTo(0, top, half, bottom)
    s.lineTo(half, bottom - 0.42)
    s.quadraticCurveTo(0, top - 0.42, -half, bottom - 0.42)
    s.closePath()
    add(new T.ExtrudeGeometry(s, { depth: 0.42, bevelEnabled: false }), limestone, 0, 2.4, 25.4)
    for (const side of [-1, 1]) {
      box(side * radius, 1.91, 25.65, 0.76, 3.66, 0.87, pale)
      box(side * radius, 3.72, 25.65, 1.0, 0.2, 1.04, limestone)
      box(side * radius, 0.25, 25.65, 1.05, 0.39, 0.99, stone)
    }
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 64
    const g = c.getContext('2d')!
    g.font = 'bold 36px Georgia'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = '#473427'
    g.fillText('M A P O   H A L L', 256, 34)
    const tex = new T.CanvasTexture(c)
    tex.colorSpace = T.SRGBColorSpace
    add(
      new T.PlaneGeometry(3.95, 0.43),
      new T.MeshBasicMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -0.2,
      }),
      0,
      4.45,
      25.825,
      false,
    )
  }
  archGate()
  for (let j = 0; j < 32; j++) {
    const y = ((j + 1) * plateau) / 32
    box(0, y / 2 - 0.12, 25.25 - j * 0.472, 7.35, y + 0.24, 0.51, j % 5 ? ledge : earthStone)
  }
  for (const side of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      const h = 0.87 + j * 1.04
      box(
        side * 15.2,
        h / 2 - 0.23,
        22.6 - j * 2.9,
        23.4,
        h + 0.46,
        1.1,
        j === 0 ? stone : earthStone,
      )
      box(side * 15.2, h + 0.035, 22.5 - j * 2.9, 23.5, 0.12, 1.59, ledge)
    }
    box(side * 16.65, plateau + 0.53, 10.8, 26, 1.09, 0.44, pale)
    box(side * 16.65, plateau + 1.11, 10.8, 26.45, 0.14, 0.54, limestone)
    for (let j = 0; j < 14; j++) {
      const x = side * (4.4 + j * 1.86)
      box(x, plateau + 0.57, 11.05, 1.35, 0.5, 0.034, ledge, false)
    }
  }
  box(0, -0.31, 31.6, 83.6, 0.13, 9.8, road, false)
  box(0, -0.17, 26.8, 82.9, 0.18, 1.11, trim, false)
  box(0, -0.03, 26.57, 83.0, 0.13, 0.23, ledge, false)
  box(0, plateau + 0.05, 5.25, 46, 0.15, 10.54, floor, false)
  // Ceiling beams and confined shadows make the change of scale legible.
  for (let i = 0; i < 13; i++)
    box(-11.2 + i * 1.85, plateau + 5.93, 6.73, 0.13, 0.12, 5.45, trim, false)
  for (let t = 0; t < 17; t++)
    box(-20 + t * 2.5, plateau + 0.153, 6.73, 0.042, 0.009, 5.7, trim, false)

  const dummy = new T.Object3D()
  const wallPalette = [0xb58c67, 0xaa7b58, 0xba9071, 0xba966d, 0xc69b75, 0xa56e51, 0x9a795b]
  const roofPalette = [
    0x79483c, 0x96573e, 0xab583d, 0x744941, 0x665653, 0xae7755, 0x5d5047, 0x8a5947,
  ]
  const houseRoof = gable(1, 1, 1)
  houseRoof.translate(0, -0.025, -0.5)
  const forests: { x: number; y: number; z: number; size: number }[] = []
  const bCount = walkLod ? (mobile ? 560 : 820) : mobile ? 665 : 1070
  const walls = new T.InstancedMesh(geoBox, m(0xffffff, plasterMap), bCount)
  const roofs = new T.InstancedMesh(houseRoof, m(0xffffff, roofMap, 0.065), bCount)
  const windows = new T.InstancedMesh(geoBox, shadow, bCount * 2)
  let wc = 0
  for (let i = 0; i < bCount; i++) {
    const row = Math.floor(i / 37)
    const x = ((i % 37) - 18) * 5.5 + (rng() - 0.5) * 4.25
    const z = 40 + row * 5.12 + (rng() - 0.5) * 4.35
    const h = 1.6 + rng() * 1.78 + (rng() > 0.943 ? 1.8 : 0)
    const w = 2.3 + rng() * 3.05,
      d = 2.65 + rng() * 3.68
    const angle = (rng() - 0.5) * 0.57 + Math.sin(x * 0.015) * 0.27
    const y = earth(x, z) - 0.31
    if ((Math.sin(x * 0.061 + z * 0.029) > 0.9 && rng() < 0.52) || (i > 40 && rng() < 0.08)) {
      forests.push({ x, y, z, size: 1.4 + rng() * 2.2 })
      continue
    }
    dummy.position.set(x, y + h / 2, z)
    dummy.rotation.set(0, angle, 0)
    dummy.scale.set(w, h, d)
    dummy.updateMatrix()
    walls.setMatrixAt(wc, dummy.matrix)
    walls.setColorAt(wc, new T.Color(wallPalette[Math.floor(rng() * wallPalette.length)]))
    dummy.position.y = y + h
    dummy.scale.set(w + 0.37, 0.54 + rng() * 0.75, d + 0.49)
    dummy.updateMatrix()
    roofs.setMatrixAt(wc, dummy.matrix)
    roofs.setColorAt(wc, new T.Color(roofPalette[Math.floor(rng() * roofPalette.length)]))
    for (const side of [-1, 1]) {
      const fx = side * w * 0.23
      dummy.position.set(
        x + Math.cos(angle) * fx - Math.sin(angle) * d * 0.51,
        y + h * 0.62,
        z - Math.sin(angle) * fx - Math.cos(angle) * d * 0.51,
      )
      dummy.scale.set(0.32, 0.46, 0.09)
      dummy.updateMatrix()
      windows.setMatrixAt(wc * 2 + (side === -1 ? 0 : 1), dummy.matrix)
    }
    ++wc
  }
  walls.count = roofs.count = wc
  windows.count = wc * 2
  for (const node of [walls, roofs, windows]) {
    node.receiveShadow = true
    scene.add(node)
  }
  const canopy = new T.IcosahedronGeometry(1, mobile || walkLod ? 1 : 2)
  const cp = canopy.attributes.position
  const leafColors = []
  for (let i = 0; i < cp.count; i++) {
    const x = cp.getX(i),
      y = cp.getY(i),
      z = cp.getZ(i)
    const rough =
      Math.sin(x * 13 + y * 4) * Math.sin(z * 10 - x * 9) * 0.15 +
      Math.sin((x + y + z) * 18) * 0.045
    const l = 0.77 + 0.15 * y + rough * 0.8
    cp.setXYZ(i, x * (1 + rough), y * (1 + rough), z * (1 + rough))
    leafColors.push(l, l, l)
  }
  canopy.setAttribute('color', new T.Float32BufferAttribute(leafColors, 3))
  canopy.computeVertexNormals()
  const leafMaterial = m(0xffffff)
  leafMaterial.vertexColors = true
  const leaves = new T.InstancedMesh(canopy, leafMaterial, 1400)
  const trunks = new T.InstancedMesh(geoBox, m(0x796346), 350)
  let tx = 0,
    lx = 0
  for (let i = 0; i < 50; i++) {
    const x = (rng() - 0.5) * 98,
      z = 12 + rng() * 48
    if ((Math.abs(x) < 27 && z < 29) || (Math.abs(x) < 23 && z < 42)) continue
    forests.push({ x, y: earth(x, z), z, size: 2.3 + rng() * 3.7 })
  }
  for (const { x, y, z, size } of forests) {
    dummy.position.set(x, y + size * 0.54, z)
    dummy.rotation.set(0, rng(), 0.07)
    dummy.scale.set(0.15 * size, size * 1.2, 0.16 * size)
    dummy.updateMatrix()
    trunks.setMatrixAt(tx++, dummy.matrix)
    for (let n = 0; n < 5; n++) {
      dummy.position.set(
        x + (rng() - 0.5) * size,
        y + size * (0.85 + rng() * 0.38),
        z + (rng() - 0.5) * size,
      )
      dummy.rotation.set(rng(), rng(), rng() * 0.28)
      dummy.scale.set(size * 0.62, size * 0.39, size * 0.58)
      dummy.updateMatrix()
      leaves.setMatrixAt(lx, dummy.matrix)
      leaves.setColorAt(
        lx++,
        new T.Color([0x6a6947, 0x7b764b, 0x565b3a, 0x7d8051, 0x8c8458][Math.floor(rng() * 5)]),
      )
    }
  }
  leaves.count = lx
  trunks.count = tx
  leaves.receiveShadow = true
  scene.add(leaves, trunks)
  for (const [x, z] of [
    [-10, 29.25],
    [12, 28.5],
    [-23, 28.7],
    [27, 27.9],
    [-34, 27.4],
    [38, 27.1],
  ]) {
    box(x, 1.58, z, 0.095, 3.21, 0.1, brown)
    box(x - 0.2, 3.1, z, 0.49, 0.075, 0.095, brown)
    add(
      new T.SphereGeometry(0.11, 10, 8),
      new T.MeshBasicMaterial({ color: 0xe7c799 }),
      x - 0.39,
      3.02,
      z,
      false,
    )
  }
}

const sunVector = new T.Vector3(-0.64, 0.255, 0.743).normalize()

function sky(scene: T.Scene) {
  const mat = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: { sun: { value: sunVector } },
    vertexShader: `
      varying vec3 ray;
      void main() { ray=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }
    `,
    fragmentShader: `
      varying vec3 ray;
      uniform vec3 sun;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec3 d=normalize(ray);
        float y=max(0.,d.y);
        vec3 color=mix(vec3(.57,.34,.17),vec3(.106,.217,.292),smoothstep(0.,.75,y));
        float glow=max(dot(d,sun),0.);
        color=mix(color,vec3(.97,.53,.23),pow(glow,9.)*.42);
        vec2 cloud=d.xz/(y+.24)*2.7 + vec2(4.3,18.6);
        float n=noise(cloud)*.58+noise(cloud*2.05)*.29+noise(cloud*4.1)*.13;
        float vapor=smoothstep(.51,.77,n)*smoothstep(0.,.16,y);
        color=mix(color,vec3(.49,.35,.29)+vec3(.17,.10,.03)*pow(glow,4.),vapor*.55);
        color+=vec3(1.,.63,.28)*(smoothstep(.9991,.9996,glow)*1.7+pow(glow,92.)*.35);
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  })
  const dome = new T.Mesh(new T.SphereGeometry(365, 36, 24), mat)
  dome.renderOrder = -25
  scene.add(dome)
}

function dust(scene: T.Scene, mobile: boolean) {
  const r = random(39)
  const positions = [],
    sizes = []
  const count = mobile ? 58 : 148
  for (let i = 0; i < count; i++) {
    positions.push((r() - 0.5) * 39, 1 + r() * 12, -1 + r() * 40)
    sizes.push(r())
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('size', new T.Float32BufferAttribute(sizes, 1))
  const mat = new T.ShaderMaterial({
    uniforms: { time: { value: 0 }, enabled: { value: 1 } },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float time;
      attribute float size;
      varying float a;
      void main(){
        vec3 p=position;
        p.x+=sin(time*.35+position.y)*.48;
        p.y+=sin(time*.16+position.x)*.47;
        vec4 v=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp((11.+size*18.)/max(1.,-v.z),.8,4.);
        a=smoothstep(1.,5.,-v.z)*(1.-smoothstep(13.,45.,-v.z));
      }
    `,
    fragmentShader: `
      uniform float enabled;
      varying float a;
      void main(){
        float d=length(gl_PointCoord-.5);
        gl_FragColor=vec4(1.,.81,.53,(1.-smoothstep(.1,.5,d))*a*.29*enabled);
      }
    `,
  })
  const cloud = new T.Points(geo, mat)
  scene.add(cloud)
  return mat
}

export function mountMapoWorld(host: HTMLElement, onReady: () => void, onFailure: () => void) {
  const mobile = matchMedia('(max-width: 720px)').matches
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const renderer = new T.WebGLRenderer({ antialias: !mobile, powerPreference: 'high-performance' })
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(48, 1, 0.15, 395)
  renderer.outputColorSpace = T.SRGBColorSpace
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.22
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.14 : 1.4))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  scene.background = new T.Color(0xb08b70)
  scene.fog = new T.FogExp2(0xb49678, 0.0109)
  const ambient = new T.HemisphereLight(0xbacfe0, 0x7d593f, 1.55)
  const sun = new T.DirectionalLight(0xffc38c, 2.7)
  sun.position.copy(sunVector).multiplyScalar(41)
  sun.castShadow = true
  sun.shadow.mapSize.set(mobile ? 512 : 1024, mobile ? 512 : 1024)
  Object.assign(sun.shadow.camera, {
    left: -40,
    right: 40,
    top: 40,
    bottom: -37,
    near: 0.1,
    far: 115,
  })
  sun.shadow.normalBias = 0.09
  sun.shadow.bias = -0.00038
  scene.add(ambient, sun)
  sky(scene)
  meshScene(scene, mobile)
  const air = dust(scene, mobile)
  const canvas = renderer.domElement
  canvas.setAttribute('aria-hidden', 'true')
  host.append(canvas)
  host.dataset.mapoCamera = '1'
  let destroyed = false,
    started = false,
    active = 0,
    raf = 0,
    intersect = true
  let pointerX = 0,
    pointerY = 0,
    driftX = 0,
    driftY = 0
  let startTime = 0,
    span = 0
  let railPos: T.CatmullRomCurve3 | null = null,
    railAt: T.CatmullRomCurve3 | null = null
  const position = vec(shots[0].position),
    target = vec(shots[0].target),
    look = new T.Vector3()
  let fov = shots[0].fov,
    fromFov = fov,
    lastDraw = 0
  const viewportFov = () => fov + (camera.aspect < 0.85 ? 14 : 0)
  function resize() {
    camera.aspect = Math.max(1, host.clientWidth) / Math.max(1, host.clientHeight)
    renderer.setSize(Math.max(1, host.clientWidth), Math.max(1, host.clientHeight), false)
    camera.fov = viewportFov()
    camera.updateProjectionMatrix()
    if (!raf && !destroyed) raf = requestAnimationFrame(draw)
  }
  function draw(now: number) {
    raf = 0
    if (destroyed || !intersect || document.hidden) return
    if (reduced.matches || ((mobile || !railPos) && now - lastDraw < 26)) {
      if (!reduced.matches) {
        raf = requestAnimationFrame(draw)
        return
      }
    }
    lastDraw = now
    if (railPos && railAt) {
      const raw = reduced.matches ? 1 : clamp((now - startTime) / span, 0, 1)
      const p = raw * raw * (3 - 2 * raw)
      railPos.getPoint(p, position)
      railAt.getPoint(p, target)
      fov = T.MathUtils.lerp(fromFov, shots[active].fov, p)
      if (raw >= 1) {
        railPos = null
        railAt = null
        host.dataset.mapoCamera = String(active + 1)
      }
    }
    driftX = T.MathUtils.lerp(driftX, reduced.matches ? 0 : pointerX, 0.063)
    driftY = T.MathUtils.lerp(driftY, reduced.matches ? 0 : pointerY, 0.063)
    camera.position.copy(position)
    look.copy(target).add(new T.Vector3(driftX * 0.65, driftY * 0.4, 0))
    camera.lookAt(look)
    camera.fov = viewportFov()
    camera.updateProjectionMatrix()
    air.uniforms.time.value = now / 1000
    air.uniforms.enabled.value = reduced.matches ? 0 : 1
    renderer.render(scene, camera)
    if (!started) {
      started = true
      renderer.shadowMap.autoUpdate = false
      onReady()
    }
    if (!reduced.matches) raf = requestAnimationFrame(draw)
  }
  function pick(index: number) {
    if (index === active) return
    const old = active
    active = index
    host.dataset.mapoCamera = 'moving'
    const direction = index > old ? 1 : -1
    const order =
      old === 0 && index === 2
        ? [...approach, ...overlook.slice(1)]
        : old === 2 && index === 0
          ? [...approach, ...overlook.slice(1)].reverse()
          : direction === 1
            ? Math.max(old, index) === 1
              ? approach
              : overlook
            : (Math.max(old, index) === 1 ? approach : overlook).slice().reverse()
    const frames = [
      { position: position.toArray() as XYZ, target: target.toArray() as XYZ, fov },
      ...order.slice(1, -1),
      shots[index],
    ]
    railPos = new T.CatmullRomCurve3(
      frames.map((s) => vec(s.position)),
      false,
      'centripetal',
    )
    railAt = new T.CatmullRomCurve3(
      frames.map((s) => vec(s.target)),
      false,
      'centripetal',
    )
    fromFov = fov
    span = Math.abs(index - old) > 1 ? 4900 : old === 0 || index === 0 ? 3450 : 2550
    startTime = performance.now()
    if (!raf) raf = requestAnimationFrame(draw)
  }
  const change = () => {
    if (!raf && !destroyed) raf = requestAnimationFrame(draw)
  }
  const cursor = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return
    const r = host.getBoundingClientRect()
    pointerX = (event.clientX - r.left) / r.width - 0.5
    pointerY = 0.5 - (event.clientY - r.top) / r.height
  }
  const leave = () => {
    pointerX = pointerY = 0
  }
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  const visibility = new IntersectionObserver(([entry]) => {
    intersect = entry.isIntersecting
    change()
  })
  visibility.observe(host)
  const lost = (event: Event) => {
    event.preventDefault()
    cancelAnimationFrame(raf)
    raf = 0
    onFailure()
  }
  canvas.addEventListener('webglcontextlost', lost)
  host.addEventListener('pointermove', cursor, { passive: true })
  host.addEventListener('pointerleave', leave)
  document.addEventListener('visibilitychange', change)
  reduced.addEventListener('change', change)
  resize()
  return {
    pick,
    dispose() {
      destroyed = true
      observer.disconnect()
      visibility.disconnect()
      document.removeEventListener('visibilitychange', change)
      reduced.removeEventListener('change', change)
      host.removeEventListener('pointermove', cursor)
      host.removeEventListener('pointerleave', leave)
      canvas.removeEventListener('webglcontextlost', lost)
      cancelAnimationFrame(raf)
      const geos = new Set<T.BufferGeometry>(),
        mats = new Set<T.Material>(),
        textures = new Set<T.Texture>()
      scene.traverse((object) => {
        if (!('geometry' in object) || !('material' in object)) return
        const mesh = object as T.Mesh
        geos.add(mesh.geometry)
        for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
          mats.add(material)
          for (const value of Object.values(material))
            if (value instanceof T.Texture) textures.add(value)
        }
      })
      geos.forEach((g) => g.dispose())
      mats.forEach((m) => m.dispose())
      textures.forEach((t) => t.dispose())
      sun.shadow.dispose()
      renderer.dispose()
      canvas.remove()
    },
  }
}

// A reusable, static source world for the movement study. No second camera,
// canvas, perpetual render loop, or pose controller is started here.
export function buildMapoDistrict(scene: T.Scene, compact: boolean) {
  sky(scene)
  const district = new T.Group()
  district.name = 'Mapo / interpreted architectural study'
  meshScene(district, compact, true)
  scene.add(district)
  return district
}
