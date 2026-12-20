import * as THREE from 'three'

// An interpretive cityscape: geography, rooflines and density evoke Ibadan,
// but the geometry is not an archaeological reconstruction or a measured map.
const palettes = [
  [0x201a23, 0xa46b54, 0xe8ac79],
  [0x242026, 0xa76147, 0xeeb078],
  [0x281822, 0xaa5744, 0xf1a775],
  [0x242431, 0xa7755a, 0xf3c891],
  [0x202634, 0xa96855, 0xf3bb7d],
  [0x29212b, 0xad654f, 0xf2b67d],
] as const
const heightAt = (x: number, z: number) =>
  Math.sin(x * 0.102 + z * 0.049) * 1.5 +
  Math.cos(z * 0.115 - x * 0.043) * 1.3 +
  2.7 * Math.exp(-((x - 11) ** 2 / 420 + (z + 29) ** 2 / 340)) -
  2.75
const roadX = (z: number) => Math.sin(z * 0.057) * 9 + z * 0.07 + 4

export function createIbadanCity(mobile: boolean) {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(46, 1, 0.15, 145)
  scene.fog = new THREE.FogExp2(palettes[0][0], 0.023)
  const geometries: THREE.BufferGeometry[] = []
  const materials: THREE.Material[] = []
  const geo = <T extends THREE.BufferGeometry>(value: T) => {
    geometries.push(value)
    return value
  }
  const mat = <T extends THREE.Material>(value: T) => {
    materials.push(value)
    return value
  }
  const terrain = geo(new THREE.PlaneGeometry(110, 118, 85, 84))
  terrain.rotateX(-Math.PI / 2)
  terrain.translate(0, 0, -25)
  const ground = terrain.getAttribute('position')
  for (let i = 0; i < ground.count; i++) ground.setY(i, heightAt(ground.getX(i), ground.getZ(i)))
  terrain.computeVertexNormals()
  const earth = mat(
    new THREE.MeshStandardMaterial({ color: 0x513b43, roughness: 1, flatShading: true }),
  )
  scene.add(new THREE.Mesh(terrain, earth))
  const grid = mat(
    new THREE.LineBasicMaterial({
      color: 0xd39a77,
      transparent: true,
      opacity: 0.045,
      depthWrite: false,
    }),
  )
  const gridLines = new THREE.LineSegments(geo(new THREE.WireframeGeometry(terrain)), grid)
  gridLines.position.y = 0.015
  scene.add(gridLines)

  const trail: number[] = []
  for (let z = -76; z < 31; z += 0.7) {
    const x = roadX(z)
    const z2 = z + 0.7
    const x2 = roadX(z2)
    const point = (px: number, pz: number) => [px, heightAt(px, pz) + 0.075, pz]
    trail.push(
      ...point(x - 0.7, z),
      ...point(x + 0.7, z),
      ...point(x2 + 0.7, z2),
      ...point(x - 0.7, z),
      ...point(x2 + 0.7, z2),
      ...point(x2 - 0.7, z2),
    )
  }
  const pathGeometry = geo(new THREE.BufferGeometry())
  pathGeometry.setAttribute('position', new THREE.Float32BufferAttribute(trail, 3))
  const pathMaterial = mat(
    new THREE.MeshBasicMaterial({
      color: 0xcd946a,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.49,
    }),
  )
  scene.add(new THREE.Mesh(pathGeometry, pathMaterial))

  const body = geo(new THREE.BoxGeometry(1, 1, 1))
  const roof = geo(new THREE.BufferGeometry())
  const a = [-0.57, 0, -0.58],
    b = [0.57, 0, -0.58],
    c = [0, 0.58, -0.58]
  const d = [-0.57, 0, 0.58],
    e = [0.57, 0, 0.58],
    f = [0, 0.58, 0.58]
  roof.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [
        ...a,
        ...b,
        ...c,
        ...d,
        ...f,
        ...e,
        ...a,
        ...c,
        ...f,
        ...a,
        ...f,
        ...d,
        ...b,
        ...e,
        ...f,
        ...b,
        ...f,
        ...c,
      ],
      3,
    ),
  )
  roof.computeVertexNormals()
  const bodyMaterial = mat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }))
  const roofMaterial = mat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86, side: THREE.DoubleSide }),
  )
  const capacity = mobile ? 460 : 880
  const houses = new THREE.InstancedMesh(body, bodyMaterial, capacity)
  const roofs = new THREE.InstancedMesh(roof, roofMaterial, capacity)
  for (const mesh of [houses, roofs]) mesh.frustumCulled = false
  const dummy = new THREE.Object3D()
  let seed = 2403
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const walls = [0x785255, 0xa27560, 0xa66a50, 0x573d44, 0x8f6e5f]
  const tiles = [0xb55e4c, 0x6b4b53, 0xc98257, 0xa44837, 0x836265, 0xc2816f]
  let count = 0
  for (let z = 27; z > -76 && count < capacity; z -= mobile ? 2.7 : 2.18) {
    for (let x = -46; x <= 47 && count < capacity; x += mobile ? 2.8 : 2.35) {
      const px = x + (random() - 0.5) * 1.7,
        pz = z + (random() - 0.5) * 1.8
      const density = 0.61 - Math.abs(px) * 0.006 + 0.14 * Math.sin(pz * 0.22 + px * 0.17)
      if (random() > density || Math.abs(px - roadX(pz)) < 1.65) continue
      const w = 0.6 + random() * 1.28,
        depth = 0.7 + random() * 1.36,
        h = 0.32 + random() * 1.14
      const y = heightAt(px, pz) - 0.1
      dummy.rotation.y = (random() > 0.48 ? Math.PI / 2 : 0) + (random() - 0.5) * 0.42
      dummy.position.set(px, y + h * 0.5, pz)
      dummy.scale.set(w, h, depth)
      dummy.updateMatrix()
      houses.setMatrixAt(count, dummy.matrix)
      houses.setColorAt(count, new THREE.Color(walls[Math.floor(random() * walls.length)]))
      dummy.position.y = y + h - 0.025
      dummy.scale.set(w, 0.52 + random() * 0.43, depth)
      dummy.updateMatrix()
      roofs.setMatrixAt(count, dummy.matrix)
      roofs.setColorAt(count, new THREE.Color(tiles[Math.floor(random() * tiles.length)]))
      count++
    }
  }
  houses.count = roofs.count = count
  scene.add(houses, roofs)

  const sky = new THREE.HemisphereLight(0xffdfc9, 0x5a435c, 1.48)
  const sun = new THREE.DirectionalLight(palettes[0][2], 2.05)
  sun.position.set(-20, 14, -30)
  scene.add(sky, sun)

  const position = new THREE.Vector3(),
    target = new THREE.Vector3()
  const fogColor = new THREE.Color(),
    sunColor = new THREE.Color(),
    groundColor = new THREE.Color()
  const accent = new THREE.Color()
  return {
    scene,
    camera,
    count,
    resize(width: number, height: number) {
      camera.aspect = width / height
      camera.fov = width / height < 0.83 ? 54 : 46
      camera.updateProjectionMatrix()
    },
    frame(
      waypoint: number,
      act: number,
      entered: boolean,
      pan: number,
      focus: 'people' | 'place' | 'routes',
    ) {
      const palette = palettes[act - 1] ?? palettes[0]
      fogColor.setHex(palette[0])
      sunColor.setHex(palette[2])
      groundColor.setHex(0x513b43).lerp(accent.setHex(palette[1]), 0.24)
      ;(scene.fog as THREE.FogExp2).color.copy(fogColor)
      sun.color.copy(sunColor)
      earth.color.copy(groundColor)
      const isPortrait = camera.aspect < 0.83
      const travel = Math.min(17, Math.max(0, waypoint))
      const sway = Math.sin(travel * 0.67) * 6
      const z = entered ? 19 - travel * 2.65 : 30
      const x = entered ? roadX(z + 3) - 6 + sway : 5
      position.set(
        x + Math.sin(pan) * (isPortrait ? 4.3 : 6.5),
        entered ? 7.1 + Math.sin(travel * 0.43) * 2.45 : 11.6,
        z - Math.abs(1 - Math.cos(pan)) * 2.2,
      )
      const lookZ = z - (focus === 'people' ? 16 : 24)
      const lookX =
        x + (isPortrait ? 4.6 : 3.3) + (focus === 'routes' ? 3.6 : 0) + Math.sin(pan) * 2
      target.set(lookX, 0.95 + (isPortrait ? 0.9 : 0), lookZ)
      camera.position.copy(position)
      camera.lookAt(target)
    },
    dispose() {
      houses.dispose()
      roofs.dispose()
      geometries.forEach((geometry) => geometry.dispose())
      materials.forEach((material) => material.dispose())
      scene.clear()
    },
  }
}
