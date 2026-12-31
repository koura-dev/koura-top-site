import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export function ThreeLogo() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    } catch {
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.25

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(36, 1, 0.5, 100)
    camera.position.set(0, 0.2, 13.5)

    const rootGroup = new THREE.Group()
    scene.add(rootGroup)

    const logoGroup = new THREE.Group()
    rootGroup.add(logoGroup)

    // Warm cinematic studio lighting for signature orange emblem
    scene.add(new THREE.AmbientLight(0xfff1e0, 0.72))

    const orangeLight = new THREE.PointLight(0xff6b00, 42, 44)
    orangeLight.position.set(6, 5, 8)
    scene.add(orangeLight)

    const amberLight = new THREE.PointLight(0xffae42, 34, 42)
    amberLight.position.set(-7, -4, 6)
    scene.add(amberLight)

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.2)
    rimLight.position.set(0, 6, -8)
    scene.add(rimLight)

    const faceMaterial = new THREE.MeshStandardMaterial({
      color: 0xff6b00,
      emissive: 0xc2410c,
      emissiveIntensity: 0.34,
      metalness: 0.68,
      roughness: 0.2,
    })

    const sideMaterial = new THREE.MeshStandardMaterial({
      color: 0x7c2d12,
      emissive: 0x431407,
      emissiveIntensity: 0.38,
      metalness: 0.82,
      roughness: 0.3,
    })

    const polygons = [
      '184,276 284,363 445,363 271,203',
      '479,51 417,103 521,192 417,281 477,333 640,192',
      '454,7 304,6 130,162 129,8 7,7 7,362 129,363 130,280',
    ]

    const parts: THREE.Mesh[] = []
    polygons.forEach((polygon) => {
      const shape = new THREE.Shape()
      const points = polygon.split(' ').map((point) => {
        const [x, y] = point.split(',').map(Number)
        return new THREE.Vector2((x - 324) / 100, (185 - y) / 100)
      })
      points.forEach((point, pointIndex) => {
        if (pointIndex === 0) shape.moveTo(point.x, point.y)
        else shape.lineTo(point.x, point.y)
      })
      shape.closePath()
      const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: 1.05,
        bevelThickness: 0.1,
        bevelSize: 0.055,
        bevelSegments: 4,
      })
      geometry.translate(0, 0, -0.525)
      const mesh = new THREE.Mesh(geometry, [faceMaterial, sideMaterial])
      logoGroup.add(mesh)
      parts.push(mesh)
    })

    // Orbital energy rings around the emblem
    const ring1Geo = new THREE.TorusGeometry(4.45, 0.032, 16, 120)
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: 0xff6b00,
      transparent: true,
      opacity: 0.62,
    })
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat)
    ring1.rotation.x = Math.PI * 0.36
    ring1.rotation.y = Math.PI * 0.12
    rootGroup.add(ring1)

    const ring2Geo = new THREE.TorusGeometry(5.15, 0.024, 16, 120)
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0xffae42,
      transparent: true,
      opacity: 0.48,
    })
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat)
    ring2.rotation.x = -Math.PI * 0.28
    ring2.rotation.y = -Math.PI * 0.18
    rootGroup.add(ring2)

    // Floating fiery energy shards
    const shardGeo = new THREE.OctahedronGeometry(0.14, 0)
    const shards: { mesh: THREE.Mesh; angle: number; radius: number; speed: number; yOff: number }[] = []
    for (let i = 0; i < 12; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: i % 3 === 0 ? 0xffd27d : i % 2 === 0 ? 0xff6b00 : 0xea580c,
        emissive: i % 3 === 0 ? 0xff9e2c : 0xff5500,
        emissiveIntensity: 0.85,
        metalness: 0.6,
        roughness: 0.2,
      })
      const mesh = new THREE.Mesh(shardGeo, mat)
      rootGroup.add(mesh)
      shards.push({
        mesh,
        angle: (i / 12) * Math.PI * 2,
        radius: 3.9 + (i % 3) * 0.72,
        speed: 0.32 + (i % 4) * 0.08,
        yOff: Math.sin(i * 1.7) * 1.6,
      })
    }

    const offsets = [[0, -2.8, 2.2], [3.6, 0.4, -1.8], [-3.5, 1.1, 1.2]]
    let rotationY = -0.35
    let velocityY = 0
    let drag: number | null = null
    let frame = 0

    const resize = () => {
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      if (!width || !height) return
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.position.z = Math.max(13.5, 12.8 / camera.aspect)
      camera.updateProjectionMatrix()
    }
    resize()
    window.addEventListener('resize', resize)

    const onDown = (event: PointerEvent) => {
      drag = event.clientX
      velocityY = 0
      canvas.setPointerCapture(event.pointerId)
    }
    const onUp = () => { drag = null }
    const onMove = (event: PointerEvent) => {
      if (drag !== null) {
        const delta = (event.clientX - drag) * 0.011
        rotationY += delta
        velocityY = delta
        drag = event.clientX
      }
    }
    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointercancel', onUp)
    canvas.addEventListener('pointermove', onMove)

    const animate = (time = 0) => {
      const t = time * 0.001
      const scrollAmount = Math.min(window.scrollY / 620, 1)

      if (drag === null) {
        rotationY += velocityY
        velocityY *= 0.94
      }

      parts.forEach((mesh, index) => {
        mesh.position.set(
          offsets[index][0] * scrollAmount * 0.34,
          offsets[index][1] * scrollAmount * 0.34,
          offsets[index][2] * scrollAmount * 0.34,
        )
      })

      logoGroup.rotation.y = rotationY + (reducedMotion || drag !== null ? 0 : Math.sin(t * 0.65) * 0.34)
      logoGroup.rotation.x = reducedMotion ? 0.1 : 0.1 + Math.sin(t * 0.48) * 0.09
      logoGroup.position.y = reducedMotion ? 0 : Math.sin(t * 0.9) * 0.18

      if (!reducedMotion) {
        ring1.rotation.z = t * 0.42
        ring2.rotation.z = -t * 0.31
        orangeLight.position.x = Math.cos(t * 0.7) * 7
        orangeLight.position.y = Math.sin(t * 0.55) * 5
        amberLight.position.x = -Math.cos(t * 0.6) * 7

        shards.forEach((s) => {
          const a = s.angle + t * s.speed
          s.mesh.position.set(
            Math.cos(a) * s.radius,
            s.yOff + Math.sin(a * 1.6) * 0.45,
            Math.sin(a) * s.radius * 0.68,
          )
          s.mesh.rotation.x = t * 1.4
          s.mesh.rotation.y = t * 1.1
        })
      }

      renderer.render(scene, camera)
      frame = window.requestAnimationFrame(animate)
    }
    animate()

    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
      canvas.removeEventListener('pointermove', onMove)
      faceMaterial.dispose()
      sideMaterial.dispose()
      ring1Geo.dispose()
      ring1Mat.dispose()
      ring2Geo.dispose()
      ring2Mat.dispose()
      shardGeo.dispose()
      shards.forEach((s) => (s.mesh.material as THREE.Material).dispose())
      parts.forEach((p) => p.geometry.dispose())
      renderer.dispose()
    }
  }, [])

  return <canvas ref={canvasRef} id="gl" aria-label="شعار KOURA ثلاثي الأبعاد" />
}
