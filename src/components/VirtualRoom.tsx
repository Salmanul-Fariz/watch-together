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
    const violet = new THREE.PointLight(0x8772ff, variant === 'survey' ? 4 : 17, 7, 2)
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
      camera.fov = 30; camera.position.set(1.25, 1.45, 8.2); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix()
      const phone = new THREE.Group(); phone.position.set(0, -.02, 0); phone.rotation.set(-.035, -.16, -.045); scene.add(phone); groups.push(phone)
      const caseMaterial = new THREE.MeshStandardMaterial({ color: 0x7863a8, roughness: .28, metalness: .32 })
      const frameMaterial = new THREE.MeshStandardMaterial({ color: 0xc5b5ed, roughness: .24, metalness: .54 })
      const bezelMaterial = new THREE.MeshStandardMaterial({ color: 0x292432, roughness: .32, metalness: .16 })
      box(phone, [1.9, 3.55, .19], .24, caseMaterial, [0, 0, 0])
      box(phone, [1.82, 3.47, .07], .22, frameMaterial, [0, 0, .102])
      box(phone, [1.73, 3.38, .045], .2, bezelMaterial, [0, 0, .158])

      const screen = document.createElement('canvas'); screen.width = 520; screen.height = 1000
      const ctx = screen.getContext('2d')!
      ctx.fillStyle = '#f8f6fc'; ctx.fillRect(0, 0, 520, 1000)
      ctx.fillStyle = '#302a3d'; ctx.font = '600 25px Arial'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText('9:41', 42, 58)
      ctx.fillStyle = '#7863a8'; ctx.beginPath(); ctx.arc(260, 175, 52, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#fff'; ctx.font = '600 42px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('M', 260, 176)
      ctx.fillStyle = '#302a3d'; ctx.font = '600 29px Arial'; ctx.fillText('Maya', 260, 267)
      ctx.fillStyle = '#8a8394'; ctx.font = '22px Arial'; ctx.fillText('online now', 260, 302)
      ctx.fillStyle = '#ebe5f6'; ctx.beginPath(); ctx.roundRect(54, 415, 412, 142, 32); ctx.fill()
      ctx.fillStyle = '#393344'; ctx.font = '500 35px Arial'; ctx.fillText('Movie night?', 260, 486)
      ctx.fillStyle = '#91899c'; ctx.font = '20px Arial'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic'; ctx.fillText('8:41 PM', 450, 584)
      const screenTexture = new THREE.CanvasTexture(screen); screenTexture.colorSpace = THREE.SRGBColorSpace
      add(phone, new THREE.PlaneGeometry(1.63, 3.18), new THREE.MeshBasicMaterial({ map: screenTexture, toneMapped: false }), [0, 0, .184], false)
      box(phone, [.34, .055, .018], .027, bezelMaterial, [0, 1.56, .194])
      const lens = new THREE.Mesh(new THREE.SphereGeometry(.025, 16, 12), new THREE.MeshBasicMaterial({ color: 0x706584 })); lens.position.set(.24, 1.56, .199); phone.add(lens); meshes.push(lens)
      box(phone, [.055, .32, .09], .025, frameMaterial, [-.97, .48, .005])
      box(phone, [.055, .2, .09], .025, frameMaterial, [-.97, .08, .005])
      box(phone, [.055, .42, .09], .025, frameMaterial, [.97, .3, .005])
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
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const hasIdleMotion = (variant === 'idea' || variant === 'survey') && !prefersReducedMotion
    const animate = () => {
      frame = 0
      if (!isVisible && !active && !settling) return
      elapsed += .016
      let stillTurning = false
      groups.forEach((group, index) => {
        if (group.userData.idleBaseY === undefined) group.userData.idleBaseY = group.position.y
        if (group.userData.idleBaseX === undefined) group.userData.idleBaseX = group.rotation.x
        if (group.userData.idleBaseRotationY === undefined) group.userData.idleBaseRotationY = group.rotation.y
        if (group.userData.idleBaseRotationZ === undefined) group.userData.idleBaseRotationZ = group.rotation.z
        const phase = elapsed * .52 + index * .8
        const idleActive = hasIdleMotion && isVisible
        const motion = variant === 'survey' ? 1.8 : 1
        const targetY = (group.userData.idleBaseRotationY as number) + pointerX * .16 + (idleActive ? Math.sin(phase) * .045 * motion : 0)
        const targetX = (group.userData.idleBaseX as number) + pointerY * .09 + (idleActive ? Math.sin(phase * .7) * .02 * motion : 0)
        const targetZ = (group.userData.idleBaseRotationZ as number) + (idleActive ? Math.sin(phase * .55) * .009 * motion : 0)
        group.rotation.y += (targetY - group.rotation.y) * .035
        group.rotation.x += (targetX - group.rotation.x) * .035
        group.rotation.z += (targetZ - group.rotation.z) * .035
        if (idleActive) group.position.y = (group.userData.idleBaseY as number) + Math.sin(phase * .8) * .045 * motion
        if (Math.abs(targetY - group.rotation.y) + Math.abs(targetX - group.rotation.x) + Math.abs(targetZ - group.rotation.z) > .001) stillTurning = true
      })
      const pulse = meshes.find((mesh) => mesh.userData.path)
      if (pulse) pulse.position.copy((pulse.userData.path as THREE.CatmullRomCurve3).getPoint((elapsed * .12) % 1))
      renderer.render(scene, camera)
      if ((hasIdleMotion && isVisible) || (variant === 'idea' && active) || stillTurning) frame = requestAnimationFrame(animate)
      else settling = false
    }
    const wake = () => { if (!frame) frame = requestAnimationFrame(animate) }
    const syncVisibility = () => {
      const rect = host.getBoundingClientRect()
      isVisible = rect.bottom > 0 && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth
      if (isVisible && hasIdleMotion) wake()
    }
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
    const visibilityObserver = new IntersectionObserver(([entry]) => { isVisible = entry.isIntersecting; if (isVisible && hasIdleMotion) wake() })
    visibilityObserver.observe(host)
    window.addEventListener('scroll', syncVisibility, { passive: true })
    window.addEventListener('resize', syncVisibility)
    document.addEventListener('visibilitychange', syncVisibility)
    syncVisibility()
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
      window.removeEventListener('scroll', syncVisibility); window.removeEventListener('resize', syncVisibility); document.removeEventListener('visibilitychange', syncVisibility)
      if (variant !== 'hero') pointerTarget.removeEventListener('pointerenter', onMove as EventListener)
      scene.traverse((object) => { if (object instanceof THREE.Mesh) { object.geometry.dispose(); (Array.isArray(object.material) ? object.material : [object.material]).forEach((material) => material.dispose()) } })
      stillA.dispose(); renderer.dispose(); renderer.domElement.remove()
    }
  }, [variant])

  return <div className={`room-scene room-scene-${variant}`} ref={hostRef} />
}

export default VirtualRoom
