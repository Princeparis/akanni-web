import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { ibadanChapters, type IbadanFocus } from '@/data/ibadan'
import { ibadanGallery, type IbadanSculpture } from '@/data/ibadan-gallery'
import { createGalleryLibrary } from './gallery-models'
import { createParticleCloud } from './particle-surface'
import { createIbadanCity } from './ibadan-city'

/** Detailed local models rendered entirely as surface particles. */
export async function createIbadanScene(
  host: HTMLElement,
  onLost: () => void,
  onProgress: (stage: 2 | 3) => void,
) {
  const loader = new GLTFLoader()
  const head = (root: THREE.Object3D) => {
    let geometry: THREE.BufferGeometry | undefined
    root.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        geometry = child.geometry
        const materials = Array.isArray(child.material) ? child.material : [child.material]
        materials.forEach((material) => material.dispose())
      }
    })
    if (!geometry) throw new Error('Portrait model has no geometry')
    return geometry
  }
  const sources = createGalleryLibrary()
  const portraits: Partial<Record<'woman' | 'man', Promise<void>>> = {}
  const loadPortrait = (kind: 'woman' | 'man') => {
    if (!portraits[kind]) {
      const name = kind === 'woman' ? 'iyalode' : 'commander'
      portraits[kind] = loader
        .loadAsync(`/ibadan/models/${name}-study.glb`)
        .then(({ scene }) => {
          const geometry = head(scene)
          if (disposed) geometry.dispose()
          else sources.setPortrait(kind, geometry)
        })
        .catch((error: unknown) => {
          delete portraits[kind]
          throw error
        })
    }
    return portraits[kind]!
  }
  onProgress(2)
  const mobile = host.clientWidth < 760
  const particleCount = mobile ? 65000 : 120000
  const clouds = new Map<IbadanSculpture, ReturnType<typeof createParticleCloud>>()
  const library = {
    get(type: IbadanSculpture) {
      let cloud = clouds.get(type)
      if (!cloud) {
        // Keep only four point buffers; active transition layers retain their data.
        if (clouds.size >= 4) {
          for (const [key, previous] of clouds) {
            if (previous.group.parent) continue
            previous.geometry.dispose()
            previous.material.dispose()
            previous.depthMaterial.dispose()
            clouds.delete(key)
            break
          }
        }
        cloud = createParticleCloud(
          sources.get(type),
          particleCount,
          1829,
          host.clientHeight,
          Math.min(devicePixelRatio, mobile ? 1.35 : 1.75),
        )
        clouds.set(type, cloud)
      } else {
        clouds.delete(type)
        clouds.set(type, cloud)
      }
      return cloud.group
    },
    opacity(group: THREE.Group, value: number) {
      clouds.get(group.name as IbadanSculpture)!.material.uniforms.uOpacity.value = value
    },
    resize() {
      for (const cloud of clouds.values()) cloud.material.uniforms.uHeight.value = host.clientHeight
    },
    dispose() {
      for (const cloud of clouds.values()) {
        cloud.geometry.dispose()
        cloud.material.dispose()
        cloud.depthMaterial.dispose()
      }
      clouds.clear()
      sources.dispose()
    },
  }
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    })
  } catch (error) {
    library.dispose()
    throw error
  }
  const city = createIbadanCity(mobile)
  renderer.autoClear = false
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.35 : 1.75))
  renderer.setClearColor(0x10110e, 0)
  renderer.toneMapping = THREE.NoToneMapping
  const canvas = renderer.domElement
  canvas.className = 'ibadan-canvas'
  canvas.setAttribute('role', 'img')
  canvas.setAttribute(
    'aria-label',
    'Interpretive three-dimensional cityscape. Drag to look around or use the city controls.',
  )
  host.appendChild(canvas)
  host.dataset.renderer = 'particles'
  host.dataset.particleCount = String(particleCount)
  host.dataset.scene = 'origins'
  host.dataset.view = 'place'
  host.dataset.environment = 'hillside-city'
  host.dataset.buildings = String(city.count)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 70)

  let chapter = 0,
    entered = false,
    reduced = false,
    paused = false,
    visible = true,
    lost = false,
    disposed = false,
    inspection = false,
    frame = 0,
    previous = 0,
    progress = 1,
    focus: IbadanFocus = 'place',
    direction = 1,
    turn = -0.2,
    targetTurn = -0.2,
    cameraTravel = 1,
    cityWaypoint = 0,
    cityFrom = 0,
    cityTravel = 1,
    inspectionRequest = 0
  const empty = new THREE.Group()
  let current = empty,
    outgoing: THREE.Group | null = null
  let dragging: { x: number; y: number } | null = null
  const cameraPosition = new THREE.Vector3(0, 2.6, 11)
  const cameraTarget = new THREE.Vector3(0, 1.75, 0)
  let fromPosition = cameraPosition.clone(),
    fromTarget = cameraTarget.clone()
  const toPosition = cameraPosition.clone(),
    toTarget = cameraTarget.clone()
  const narrow = () => host.clientWidth < 760 || host.clientHeight > host.clientWidth
  const pose = () => {
    if (current === empty) return
    const portrait = narrow()
    const shortPhone = portrait && host.clientHeight < 700
    const bounds = new THREE.Box3().setFromObject(current)
    const size = bounds.getSize(new THREE.Vector3())
    const center = bounds.getCenter(new THREE.Vector3())
    const heightFraction = entered
      ? portrait
        ? shortPhone
          ? 0.29
          : 0.36
        : 0.57
      : portrait
        ? 0.43
        : 0.55
    const widthFraction = portrait ? 0.84 : entered ? 0.4 : 0.65
    const halfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    const distance =
      Math.max(
        size.y / (2 * halfFov * heightFraction),
        size.x / (2 * halfFov * camera.aspect * widthFraction),
      ) +
      size.z * 0.12
    const zoom = inspection ? (portrait ? 0.78 : 0.88) : focus === 'people' ? 0.93 : 1
    const targetY = center.y - current.position.y
    toPosition.set(0, entered ? 2.9 : 2.5, distance * zoom)
    toTarget.set(0, targetY, 0)
    camera.clearViewOffset()
    camera.setViewOffset(
      host.clientWidth,
      host.clientHeight,
      inspection
        ? portrait
          ? 0
          : host.clientWidth * 0.12
        : entered && !portrait
          ? -host.clientWidth * 0.225
          : 0,
      portrait
        ? host.clientHeight * (entered ? (inspection ? 0.13 : 0.18) : 0.13)
        : host.clientHeight * (inspection ? 0.02 : entered ? 0.1 : 0.025),
      host.clientWidth,
      host.clientHeight,
    )
    camera.updateProjectionMatrix()
  }
  const reframe = () => {
    fromPosition = cameraPosition.clone()
    fromTarget = cameraTarget.clone()
    pose()
    cameraTravel = reduced ? 1 : 0
  }
  const finish = () => {
    if (outgoing) scene.remove(outgoing)
    outgoing = null
    current.position.set(0, 0, 0)
  }
  const draw = (now: number) => {
    frame = 0
    if (disposed || lost || !visible || document.hidden) return
    const dt = previous ? Math.min((now - previous) / 1000, 1.5) : 0
    previous = now
    progress = reduced || paused ? 1 : Math.min(1, progress + dt / 1.15)
    cameraTravel = reduced || paused ? 1 : Math.min(1, cameraTravel + dt / 1.45)
    const ease = 1 - Math.pow(1 - progress, 4)
    const t = 1 - Math.pow(1 - cameraTravel, 3)
    cityTravel = reduced || paused ? 1 : Math.min(1, cityTravel + dt / 1.4)
    const cityEase = 1 - Math.pow(1 - cityTravel, 3)
    cityWaypoint = THREE.MathUtils.lerp(cityFrom, chapter, cityEase)
    cameraPosition.lerpVectors(fromPosition, toPosition, t)
    cameraTarget.lerpVectors(fromTarget, toTarget, t)
    camera.position.copy(cameraPosition)
    camera.lookAt(cameraTarget)
    turn = reduced ? targetTurn : THREE.MathUtils.damp(turn, targetTurn, 9, dt)
    current.rotation.y = turn + (reduced ? 0 : (1 - ease) * direction * 0.48)
    current.position.x = reduced ? 0 : (1 - ease) * direction * 4.5
    current.position.y = reduced ? 0 : -(1 - ease) * 0.28
    if (outgoing) {
      outgoing.position.x = -ease * direction * 5
      outgoing.position.z = -ease * 2
      outgoing.rotation.y = turn - ease * direction * 0.3
    }
    if (progress === 1 && outgoing) finish()
    host.dataset.moving = String(
      progress < 1 || cameraTravel < 1 || Math.abs(turn - targetTurn) > 0.001,
    )
    if (current !== empty) library.opacity(current, reduced ? 1 : 0.25 + 0.75 * ease)
    if (outgoing) library.opacity(outgoing, 1 - ease)
    renderer.clear()
    if (inspection) renderer.render(scene, camera)
    else {
      city.frame(cityWaypoint, ibadanChapters[chapter].act, entered, turn, focus)
      renderer.render(city.scene, city.camera)
    }
    // Render on demand. No endless orbit or particle churn when a visitor reads.
    if (
      progress < 1 ||
      cameraTravel < 1 ||
      cityTravel < 1 ||
      (!reduced && Math.abs(turn - targetTurn) > 0.001)
    )
      frame = requestAnimationFrame(draw)
  }
  const wake = () => {
    cancelAnimationFrame(frame)
    previous = 0
    if (!disposed && !lost && visible && !document.hidden) frame = requestAnimationFrame(draw)
  }
  const show = (type: IbadanSculpture) => {
    const next = library.get(type)
    if (current !== next) {
      finish()
      outgoing = current === empty ? null : current
      current = next
      current.position.set(0, 0, 0)
      current.rotation.set(0, targetTurn, 0)
      scene.add(current)
      progress = reduced ? 1 : 0
      if (reduced) finish()
    }
    reframe()
    wake()
  }
  const resize = () => {
    if (!host.clientWidth || !host.clientHeight) return
    renderer.setSize(host.clientWidth, host.clientHeight)
    library.resize()
    city.resize(host.clientWidth, host.clientHeight)
    camera.aspect = host.clientWidth / host.clientHeight
    pose()
    cameraPosition.copy(toPosition)
    cameraTarget.copy(toTarget)
    fromPosition.copy(toPosition)
    fromTarget.copy(toTarget)
    cameraTravel = 1
    wake()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  const adjustTurn = (delta: number) => {
    targetTurn = inspection
      ? targetTurn + delta
      : THREE.MathUtils.clamp(targetTurn + delta, -1.75, 1.75)
  }
  const down = (event: PointerEvent) => {
    if (event.button !== 0) return
    dragging = { x: event.clientX, y: event.clientY }
    canvas.setPointerCapture(event.pointerId)
  }
  const move = (event: PointerEvent) => {
    if (!dragging) return
    adjustTurn((event.clientX - dragging.x) * 0.007)
    dragging = { x: event.clientX, y: event.clientY }
    host.dataset.turned = String(targetTurn.toFixed(2))
    wake()
  }
  const up = () => {
    dragging = null
  }
  const visibility = () => {
    cancelAnimationFrame(frame)
    if (!document.hidden) wake()
  }
  const contextLost = (event: Event) => {
    event.preventDefault()
    lost = true
    cancelAnimationFrame(frame)
    onLost()
  }
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)
  canvas.addEventListener('lostpointercapture', up)
  canvas.addEventListener('webglcontextlost', contextLost)
  document.addEventListener('visibilitychange', visibility)
  resize()
  onProgress(3)
  return {
    setEntered(value: boolean) {
      if (entered === value) return
      entered = value
      wake()
    },
    setChapter(index: number) {
      if (chapter === index) return
      cityFrom = cityWaypoint
      cityTravel = reduced ? 1 : 0
      direction = index > chapter ? 1 : -1
      chapter = index
      focus = 'place'
      targetTurn = -0.2
      inspection = false
      inspectionRequest++
      host.dataset.scene = ibadanChapters[index].id
      host.dataset.view = focus
      wake()
    },
    setView(value: IbadanFocus) {
      if (focus === value) return
      focus = value
      host.dataset.view = value
      targetTurn = value === 'routes' ? -0.65 : value === 'people' ? 0.08 : -0.2
      reframe()
      wake()
    },
    setInspection(value: boolean, onStatus: (status: InspectionStatus) => void) {
      const request = ++inspectionRequest
      if (!value) {
        inspection = false
        targetTurn = focus === 'routes' ? -0.65 : focus === 'people' ? 0.08 : -0.2
        wake()
        return
      }
      const type = ibadanGallery[ibadanChapters[chapter].id].sculpture
      const portrait =
        type === 'iyalode' ? 'woman' : type === 'commander' || type === 'writer' ? 'man' : null
      const activate = () => {
        if (disposed || request !== inspectionRequest) return
        try {
          show(type)
          inspection = true
          onStatus('ready')
        } catch {
          inspection = false
          onStatus('unavailable')
        }
      }
      if (portrait) {
        onStatus('loading')
        void loadPortrait(portrait)
          .then(activate)
          .catch(() => {
            if (!disposed && request === inspectionRequest) onStatus('unavailable')
          })
      } else activate()
    },
    rotate(delta: number) {
      adjustTurn(delta)
      host.dataset.turned = String(targetTurn.toFixed(2))
      wake()
    },
    reset() {
      targetTurn = focus === 'routes' ? -0.65 : focus === 'people' ? 0.08 : -0.2
      host.dataset.turned = String(targetTurn.toFixed(2))
      wake()
    },
    setReduced(value: boolean) {
      reduced = value
      if (value) {
        progress = cameraTravel = 1
        finish()
        turn = targetTurn
      }
      wake()
    },
    setPaused(value: boolean) {
      paused = value
      if (paused) {
        progress = cameraTravel = 1
        finish()
        turn = targetTurn
      }
      host.dataset.paused = String(paused)
      wake()
    },
    setVisible(value: boolean) {
      visible = value
      if (!value) cancelAnimationFrame(frame)
      else wake()
    },
    destroy() {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      document.removeEventListener('visibilitychange', visibility)
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', up)
      canvas.removeEventListener('lostpointercapture', up)
      canvas.removeEventListener('webglcontextlost', contextLost)
      scene.clear()
      city.dispose()
      library.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
export type InspectionStatus = 'loading' | 'ready' | 'unavailable'
export type IbadanScene = Awaited<ReturnType<typeof createIbadanScene>>
