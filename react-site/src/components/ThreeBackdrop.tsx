import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export function ThreeBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      return
    }

    const isMobile = window.innerWidth < 768
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2))
    renderer.setSize(window.innerWidth, window.innerHeight, false)

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x09090d, 0.022)

    const camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      120,
    )
    camera.position.set(0, 1.5, 22)

    // Fiery ember star / particle field
    const particleCount = isMobile ? 420 : 900
    const positions = new Float32Array(particleCount * 3)
    const colors = new Float32Array(particleCount * 3)
    const palette = [
      new THREE.Color(0xff6b00),
      new THREE.Color(0xff9e2c),
      new THREE.Color(0xea580c),
      new THREE.Color(0xffedd5),
    ]

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3
      positions[i3] = (Math.random() - 0.5) * 68
      positions[i3 + 1] = (Math.random() - 0.5) * 48
      positions[i3 + 2] = (Math.random() - 0.5) * 58 - 6
      const c = palette[i % palette.length]
      colors[i3] = c.r
      colors[i3 + 1] = c.g
      colors[i3 + 2] = c.b
    }

    const particleGeo = new THREE.BufferGeometry()
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const particleMat = new THREE.PointsMaterial({
      size: isMobile ? 0.14 : 0.12,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })

    const particles = new THREE.Points(particleGeo, particleMat)
    scene.add(particles)

    // Wireframe floating sculptures in brand orange & ember
    const icoGeo = new THREE.IcosahedronGeometry(5.5, 1)
    const icoMat = new THREE.MeshBasicMaterial({
      color: 0xff6b00,
      wireframe: true,
      transparent: true,
      opacity: 0.055,
    })
    const ico = new THREE.Mesh(icoGeo, icoMat)
    ico.position.set(-14, 5, -14)
    scene.add(ico)

    const torusGeo = new THREE.TorusKnotGeometry(4.2, 0.9, 64, 10)
    const torusMat = new THREE.MeshBasicMaterial({
      color: 0xff9e2c,
      wireframe: true,
      transparent: true,
      opacity: 0.045,
    })
    const torus = new THREE.Mesh(torusGeo, torusMat)
    torus.position.set(16, -6, -18)
    scene.add(torus)

    // Perspective wave grid floor
    const gridGeo = new THREE.PlaneGeometry(90, 90, isMobile ? 20 : 34, isMobile ? 20 : 34)
    gridGeo.rotateX(-Math.PI / 2)
    const gridMat = new THREE.MeshBasicMaterial({
      color: 0xea580c,
      wireframe: true,
      transparent: true,
      opacity: 0.055,
    })
    const grid = new THREE.Mesh(gridGeo, gridMat)
    grid.position.set(0, -10.5, -10)
    scene.add(grid)

    const gridPos = gridGeo.attributes.position as THREE.BufferAttribute
    const baseY = new Float32Array(gridPos.count)
    for (let i = 0; i < gridPos.count; i++) {
      baseY[i] = gridPos.getY(i)
    }

    let mouseX = 0
    let mouseY = 0
    let targetX = 0
    let targetY = 0
    let frame = 0

    const onPointerMove = (e: PointerEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2
      targetY = (e.clientY / window.innerHeight - 0.5) * 2
    }

    const onResize = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })

    const animate = (time = 0) => {
      const t = time * 0.00045
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const scrollRatio = window.scrollY / maxScroll

      mouseX += (targetX - mouseX) * 0.04
      mouseY += (targetY - mouseY) * 0.04

      if (!reducedMotion) {
        particles.rotation.y = t * 0.16 + mouseX * 0.12
        particles.rotation.x = Math.sin(t * 0.4) * 0.06 + mouseY * 0.06

        ico.rotation.x = t * 0.35 + scrollRatio * 2.2
        ico.rotation.y = t * 0.25 + mouseX * 0.4
        ico.position.y = 5 + Math.sin(t * 1.4) * 1.4 - scrollRatio * 8

        torus.rotation.x = -t * 0.28 + scrollRatio * 1.8
        torus.rotation.y = t * 0.38 - mouseX * 0.35
        torus.position.y = -6 + Math.cos(t * 1.2) * 1.2 + scrollRatio * 9

        for (let i = 0; i < gridPos.count; i++) {
          const x = gridPos.getX(i)
          const z = gridPos.getZ(i)
          const wave = Math.sin(x * 0.14 + t * 2.4) * 0.65 + Math.cos(z * 0.14 + t * 2.0) * 0.65
          gridPos.setY(i, baseY[i] + wave)
        }
        gridPos.needsUpdate = true
      }

      camera.position.x = mouseX * 2.4
      camera.position.y = 1.5 - mouseY * 1.4 - scrollRatio * 3.2
      camera.position.z = 22 - scrollRatio * 7.5
      camera.lookAt(0, -scrollRatio * 2, -6)

      renderer.render(scene, camera)
      frame = window.requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('resize', onResize)
      particleGeo.dispose()
      particleMat.dispose()
      icoGeo.dispose()
      icoMat.dispose()
      torusGeo.dispose()
      torusMat.dispose()
      gridGeo.dispose()
      gridMat.dispose()
      renderer.dispose()
    }
  }, [])

  return (
    <>
      <div className="aurora-bg" aria-hidden="true">
        <div className="aurora-orb aurora-orb--orange" />
        <div className="aurora-orb aurora-orb--ember" />
        <div className="aurora-orb aurora-orb--amber" />
      </div>
      <canvas
        ref={canvasRef}
        className="three-backdrop-canvas"
        aria-hidden="true"
      />
    </>
  )
}
