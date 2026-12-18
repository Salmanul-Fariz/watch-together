import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

type SceneKind = 'hero' | 'idea' | 'survey'

const roundedBox = (w: number, h: number, d: number, r = 0.08) => new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.1, h / 2.1, d / 2.1))

function VirtualRoom({ variant = 'hero', onReady }: { variant?: SceneKind; onReady?: () => void }) {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
    } catch { return }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.setClearColor(0x090b12, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.12
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.domElement.className = 'room-canvas'
    renderer.domElement.setAttribute('aria-hidden', 'true')
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40)
    const ambient = new THREE.HemisphereLight(0xbac3f1, 0x1c1825, 1.9)
    scene.add(ambient)
    const key = new THREE.DirectionalLight(0xffe1c5, 3.2)
    key.position.set(-3, 6, 5); key.castShadow = true; key.shadow.mapSize.set(512, 512); scene.add(key)
    const violet = new THREE.PointLight(0x8772ff, 17, 7, 2)
    violet.position.set(0, 2.2, -1); scene.add(violet)

    const meshes: THREE.Mesh[] = []
    const groups: THREE.Group[] = []
    const mat = (color: number, roughness = 0.62, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness })
    const add = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, position: [number, number, number], castShadow = true) => {
      const mesh = new THREE.Mesh(geometry, material); mesh.position.set(...position); mesh.castShadow = castShadow; mesh.receiveShadow = true; parent.add(mesh); meshes.push(mesh); return mesh
    }
    const box = (parent: THREE.Object3D, size: [number, number, number], radius: number, material: THREE.Material, position: [number, number, number]) => add(parent, roundedBox(...size, radius), material, position)

    // A tiny hand-painted movie still; it reads as a film image, never as a product screen.
    const makeFilmTexture = (warm: boolean) => {
      const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 300
      const ctx = canvas.getContext('2d')!
      const sky = ctx.createLinearGradient(0, 0, 0, 300)
      sky.addColorStop(0, warm ? '#34334e' : '#28384c'); sky.addColorStop(.56, warm ? '#b06c67' : '#687c91'); sky.addColorStop(1, warm ? '#e0a278' : '#c3a98e')
      ctx.fillStyle = sky; ctx.fillRect(0, 0, 512, 300)
      const sun = ctx.createRadialGradient(330, 112, 4, 330, 112, 82)
      sun.addColorStop(0, 'rgba(255,225,180,.95)'); sun.addColorStop(1, 'rgba(255,225,180,0)')
      ctx.fillStyle = sun; ctx.fillRect(220, 10, 220, 220)
      ctx.fillStyle = warm ? '#493c58' : '#36485d'
      ctx.beginPath(); ctx.moveTo(0, 212); ctx.quadraticCurveTo(120, 108, 244, 205); ctx.quadraticCurveTo(376, 96, 512, 196); ctx.lineTo(512, 300); ctx.lineTo(0, 300); ctx.fill()
      ctx.fillStyle = warm ? '#292b40' : '#28364a'
      ctx.beginPath(); ctx.moveTo(0, 252); ctx.quadraticCurveTo(130, 191, 242, 250); ctx.quadraticCurveTo(382, 170, 512, 238); ctx.lineTo(512, 300); ctx.lineTo(0, 300); ctx.fill()
      const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; return texture
    }
    const stillA = makeFilmTexture(true)
    const screenMatA = new THREE.MeshBasicMaterial({ map: stillA })
    const loader = new GLTFLoader()
    let disposed = false
    let loadedAssets = 0
    const expectedAssets = variant === 'hero' ? 4 : 0
    const loadAsset = (path: string, onReady: (asset: THREE.Group) => void) => {
      loader.load(path, ({ scene: asset }) => {
        if (disposed) {
          asset.traverse((object) => { if (object instanceof THREE.Mesh) { object.geometry.dispose(); (Array.isArray(object.material) ? object.material : [object.material]).forEach((material) => material.dispose()) } })
          return
        }
        onReady(asset)
        renderer.render(scene, camera)
        loadedAssets += 1
        if (loadedAssets >= expectedAssets) onReadyScene()
      })
    }
    const onReadyScene = () => onReady?.()
    const styleAsset = (asset: THREE.Object3D, colors: Record<string, number>) => {
      asset.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return
        const style = (material: THREE.Material) => {
          const copy = material.clone()
          if (copy instanceof THREE.MeshStandardMaterial && colors[copy.name]) {
            copy.color.setHex(colors[copy.name])
            copy.roughness = copy.name === 'metal' ? .38 : .76
          }
          return copy
        }
        object.material = Array.isArray(object.material) ? object.material.map(style) : style(object.material)
        object.castShadow = true; object.receiveShadow = true
      })
    }
    const placeAsset = (asset: THREE.Object3D, parent: THREE.Object3D, width: number, position: [number, number, number], rotationY = 0) => {
      const bounds = new THREE.Box3().setFromObject(asset)
      const size = bounds.getSize(new THREE.Vector3())
      const center = bounds.getCenter(new THREE.Vector3())
      const scale = width / size.x
      asset.position.set(-center.x, -bounds.min.y, -center.z)
      const holder = new THREE.Group(); holder.position.set(...position); holder.rotation.y = rotationY; holder.scale.setScalar(scale); holder.add(asset); parent.add(holder)
    }

    if (variant === 'hero') {
      camera.position.set(4.8, 5.8, 7.8); camera.lookAt(0, 0.12, 0)
      const room = new THREE.Group(); scene.add(room); groups.push(room)
      // Open-front lounge vignette: a single backdrop wall, warm floor, and no theater-like side walls.
      const floor = box(room, [5.45, .12, 4.8], .1, mat(0x37313a, .9), [0, -.42, .1]); floor.receiveShadow = true
      box(room, [5.45, 2.55, .13], .04, mat(0x20202b, .9), [0, .91, -2.23])
      // Two lounge chairs angle toward the screen and slightly toward each other around the table.
      loadAsset('/models/kenney/lounge-chair-relax.glb', (prototype) => {
        for (const [x, z, angle] of [[-1.25, .42, 2.72], [1.55, .02, Math.PI]] as const) {
          const chair = prototype.clone(true)
          styleAsset(chair, { metal: 0x464353, carpet: 0x64577c, wood: 0x332e40 })
          placeAsset(chair, room, .82, [x, -.36, z], angle)
        }
      })
      loadAsset('/models/kenney/television-modern.glb', (television) => {
        styleAsset(television, { metalDark: 0x171721, metal: 0x484354 })
        placeAsset(television, room, 2.12, [0, -.36, -1.94])
        add(room, new THREE.PlaneGeometry(1.7, .96), screenMatA, [0, .61, -1.715], false)
          .castShadow = false
      })
      // Low table, a cup, and a restrained amber floor pool complete the lounge.
      // A small pedestal table sits directly beneath the glass, with its base on the room floor.
      const sideTable = new THREE.Group(); sideTable.position.set(0, -.36, -.53); room.add(sideTable)
      add(sideTable, new THREE.CylinderGeometry(.32, .32, .07, 40), mat(0x665b6d, .4, .08), [0, .39, 0])
      add(sideTable, new THREE.CylinderGeometry(.075, .11, .34, 24), mat(0x484152, .46, .12), [0, .19, 0])
      add(sideTable, new THREE.CylinderGeometry(.2, .23, .06, 32), mat(0x484152, .42, .12), [0, .03, 0])
      add(sideTable, new THREE.CylinderGeometry(.045, .04, .11, 24), new THREE.MeshPhysicalMaterial({ color: 0xe1d8ed, transparent: true, opacity: .48, roughness: .12, metalness: .06, side: THREE.DoubleSide }), [.08, .48, 0], false)
      add(sideTable, new THREE.TorusGeometry(.043, .006, 8, 24), mat(0xf0e9f4, .2, .12), [.08, .536, 0], false).rotation.x = Math.PI / 2
      loadAsset('/models/kenney/floor-lamp.glb', (lamp) => {
        styleAsset(lamp, { metal: 0x484353, lamp: 0xe8c99f })
        placeAsset(lamp, room, .28, [-2.1, -.36, -.08])
      })
      loadAsset('/models/kenney/potted-plant.glb', (plant) => {
        styleAsset(plant, { wood: 0x514558, woodDark: 0x302b3b, plant: 0x667b6a })
        placeAsset(plant, room, .58, [2.15, -.36, -1.18])
      })
      const rug = new THREE.Mesh(new THREE.CircleGeometry(1.72, 64), mat(0x3c3549, .98)); rug.rotation.x = -Math.PI / 2; rug.position.set(0, -.348, .15); room.add(rug); meshes.push(rug)
      const glow = new THREE.PointLight(0xffb98c, 8, 5, 2); glow.position.set(-1.8, 1.7, .5); room.add(glow)
      const halo = add(scene, new THREE.TorusGeometry(2.55, .008, 6, 128), new THREE.MeshBasicMaterial({ color: 0xbeb1ff, transparent: true, opacity: .18 }), [0, -.33, 0], false); halo.rotation.x = Math.PI / 2
    } else if (variant === 'idea') {
      camera.position.set(0, .4, 8.8); camera.lookAt(0, 0, 0)
      // Two separate homes, each showing the same film. Their curved connection is the idea.
      const pair = new THREE.Group(); scene.add(pair); groups.push(pair)
      const windowGroup = (x: number, texture: THREE.Material, accent: number, tilt: number) => {
        const view = new THREE.Group(); view.position.set(x, .06, 0); view.rotation.y = tilt; pair.add(view)
        box(view, [2.22, 1.64, .24], .14, mat(0x292738, .34, .12), [0, 0, 0])
        add(view, new THREE.PlaneGeometry(1.94, 1.36), texture, [0, 0, .126], false)
        // A quiet lavender edge light catches the model without outlining every surface.
        box(view, [.035, 1.28, .025], .015, mat(accent, .3, .2), [-.98, 0, .138])
      }
      windowGroup(-1.4, screenMatA, 0x9d8be3, .14)
      windowGroup(1.4, screenMatA, 0x7f9ab3, -.14)
      const arcCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(-.53, -.12, -.15), new THREE.Vector3(-.32, .64, -.15), new THREE.Vector3(.28, .64, -.15), new THREE.Vector3(.53, -.12, -.15)])
      add(pair, new THREE.TubeGeometry(arcCurve, 48, .012, 8, false), new THREE.MeshBasicMaterial({ color: 0xc6bbff, transparent: true, opacity: .68 }), [0, 0, 0], false)
      const pulse = add(pair, new THREE.SphereGeometry(.065, 18, 14), new THREE.MeshBasicMaterial({ color: 0xf2eaff }), [-.53, -.12, -.06], false)
      pulse.userData.path = arcCurve
      const floor = add(scene, new THREE.CircleGeometry(2.72, 64), mat(0x171722, .95), [0, -1.18, 0], false); floor.rotation.x = -Math.PI / 2
    } else {
      camera.position.set(2.8, 1.6, 6.5); camera.lookAt(0, 0, 0)
      // A tactile, sculptural conversation: overlapping message forms, not a fake app screen.
      const conversation = new THREE.Group(); scene.add(conversation); groups.push(conversation)
      const bubbleMatA = mat(0x625779, .48), bubbleMatB = mat(0x39465a, .48)
      const bubble = (w: number, h: number, color: THREE.Material, x: number, y: number, z: number, angle: number) => {
        const item = new THREE.Group(); item.position.set(x, y, z); item.rotation.z = angle; conversation.add(item)
        box(item, [w, h, .22], .13, color, [0, 0, 0])
        // Rounded reply tail, built as a small beveled diamond.
        const tail = new THREE.Mesh(new RoundedBoxGeometry(.26, .22, .2, 3, .07), color); tail.position.set(-w * .3, -h * .44, 0); tail.rotation.z = -.48; tail.castShadow = true; item.add(tail); meshes.push(tail)
        for (let i = 0; i < 3; i += 1) {
          const line = new THREE.Mesh(new RoundedBoxGeometry(w * (i === 0 ? .54 : .68), .035, .025, 3, .017), new THREE.MeshBasicMaterial({ color: 0xf0ebff, transparent: true, opacity: i === 0 ? .68 : .32 }))
          line.position.set(-w * .055, .22 - i * .14, .126); item.add(line); meshes.push(line)
        }
        const mark = new THREE.Mesh(new THREE.SphereGeometry(.055, 14, 10), new THREE.MeshBasicMaterial({ color: 0xd7caff })); mark.position.set(-w * .31, h * .25, .13); item.add(mark); meshes.push(mark)
      }
      bubble(1.7, 1.12, bubbleMatA, -.62, .48, -.15, -.1)
      bubble(1.44, .94, bubbleMatB, .74, -.38, .38, .1)
      const floor = add(scene, new THREE.CircleGeometry(2.15, 64), mat(0x171722, .95), [0, -1.36, 0], false); floor.rotation.x = -Math.PI / 2
    }

    const fit = () => {
      const width = host.clientWidth, height = host.clientHeight
      if (!width || !height) return
      const aspect = width / height
      if (variant === 'hero') {
        const mobileZoom = aspect < 1.15 ? 1.18 : 1
        camera.position.set(4.8 * mobileZoom, 5.8 * mobileZoom, 7.8 * mobileZoom)
        camera.lookAt(0, 0.12, 0)
      }
      renderer.setSize(width, height, false); camera.aspect = aspect; camera.updateProjectionMatrix(); renderer.render(scene, camera)
    }
    let frame = 0, active = false, settling = false, isVisible = false, pointerX = 0, pointerY = 0, elapsed = 0
    const animate = () => {
      frame = 0
      if (!active && !settling) return
      elapsed += .016
      groups.forEach((group) => {
        group.rotation.y += (pointerX * .16 - group.rotation.y) * .045
        group.rotation.x += (pointerY * .09 - group.rotation.x) * .045
      })
      const pulse = meshes.find((mesh) => mesh.userData.path)
      if (pulse) pulse.position.copy((pulse.userData.path as THREE.CatmullRomCurve3).getPoint((elapsed * .12) % 1))
      renderer.render(scene, camera)
      const stillTurning = groups.some((group) => Math.abs(pointerX * .16 - group.rotation.y) + Math.abs(pointerY * .09 - group.rotation.x) > .001)
      if ((variant === 'idea' && active) || stillTurning) frame = requestAnimationFrame(animate)
      else settling = false
    }
    const wake = () => { if (!frame) frame = requestAnimationFrame(animate) }
    const onMove = (event: PointerEvent) => {
      if (!isVisible || event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      if (variant === 'hero') {
        pointerX = THREE.MathUtils.clamp((event.clientX / window.innerWidth - .5) * 2, -1, 1)
        pointerY = THREE.MathUtils.clamp((event.clientY / window.innerHeight - .5) * -2, -1, 1)
      } else {
        const rect = host.getBoundingClientRect()
        pointerX = THREE.MathUtils.clamp(((event.clientX - rect.left) / rect.width - .5) * 2, -1, 1)
        pointerY = THREE.MathUtils.clamp(((event.clientY - rect.top) / rect.height - .5) * -2, -1, 1)
      }
      active = true; settling = false
      wake()
    }
    const onLeave = () => { active = false; settling = true; pointerX = 0; pointerY = 0; wake() }
    const resizeObserver = new ResizeObserver(fit); resizeObserver.observe(host)
    const visibilityObserver = new IntersectionObserver(([entry]) => { isVisible = entry.isIntersecting })
    visibilityObserver.observe(host)
    const pointerTarget: Document | HTMLDivElement = variant === 'hero' ? document : host
    pointerTarget.addEventListener('pointermove', onMove as EventListener)
    pointerTarget.addEventListener('pointerleave', onLeave)
    if (variant !== 'hero') pointerTarget.addEventListener('pointerenter', onMove as EventListener)
    fit()
    if (expectedAssets === 0) onReadyScene()
    return () => {
      disposed = true
      if (frame) cancelAnimationFrame(frame)
      resizeObserver.disconnect(); visibilityObserver.disconnect(); pointerTarget.removeEventListener('pointermove', onMove as EventListener); pointerTarget.removeEventListener('pointerleave', onLeave)
      if (variant !== 'hero') pointerTarget.removeEventListener('pointerenter', onMove as EventListener)
      scene.traverse((object) => { if (object instanceof THREE.Mesh) { object.geometry.dispose(); (Array.isArray(object.material) ? object.material : [object.material]).forEach((material) => material.dispose()) } })
      stillA.dispose(); renderer.dispose(); renderer.domElement.remove()
    }
  }, [variant])

  return <div className={`room-scene room-scene-${variant}`} ref={hostRef} />
}

export default VirtualRoom
