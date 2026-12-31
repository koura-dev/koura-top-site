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
      canvas.remove()
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(35, 1, 1, 100)
    camera.position.z = 13
    const group = new THREE.Group()
    scene.add(group)
    scene.add(new THREE.AmbientLight(0xffffff, 0.65))
    const light = new THREE.DirectionalLight(0xffffff, 0.6)
    light.position.set(3, 5, 8)
    scene.add(light)

    const orange = new THREE.MeshStandardMaterial({ color: 0xf87115, roughness: 0.45 })
    const darkOrange = new THREE.MeshStandardMaterial({ color: 0x9a3f04, roughness: 0.6 })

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
        depth: 1,
        bevelThickness: 0.08,
        bevelSize: 0.04,
        bevelSegments: 3,
      })
      geometry.translate(0, 0, -0.5)
      const mesh = new THREE.Mesh(geometry, [orange, darkOrange])
      group.add(mesh)
      parts.push(mesh)
    })

    const offsets = [[0, -3, 2], [4, 0, -2], [-4, 1, 1]]
    let rotationY = -0.45
    let drag: number | null = null
    let frame = 0

    const resize = () => {
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      if (!width || !height) return
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.position.z = Math.max(14, 13 / camera.aspect)
      camera.updateProjectionMatrix()
    }
    resize()
    window.addEventListener('resize', resize)

    const onDown = (event: PointerEvent) => {
      drag = event.clientX
      canvas.setPointerCapture(event.pointerId)
    }
    const onUp = () => { drag = null }
    const onMove = (event: PointerEvent) => {
      if (drag !== null) {
        rotationY += (event.clientX - drag) * 0.01
        drag = event.clientX
      }
    }
    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointercancel', onUp)
    canvas.addEventListener('pointermove', onMove)

    const animate = (time = 0) => {
      const scrollAmount = Math.min(window.scrollY / 600, 1)
      parts.forEach((mesh, index) => {
        mesh.position.set(
          offsets[index][0] * scrollAmount * 0.3,
          offsets[index][1] * scrollAmount * 0.3,
          offsets[index][2] * scrollAmount * 0.3,
        )
      })
      group.rotation.y = rotationY + (reducedMotion || drag !== null ? 0 : Math.sin(time / 1600) * 0.3)
      group.rotation.x = 0.1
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
      renderer.dispose()
    }
  }, [])

  return <canvas ref={canvasRef} id="gl" aria-label="شعار KOURA ثلاثي الأبعاد" />
}
