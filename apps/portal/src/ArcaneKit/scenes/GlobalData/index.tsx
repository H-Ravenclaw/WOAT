import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import gsap from 'gsap'
import styles from './style.module.scss'

const vertexShader = `
  varying vec3 vNormal;
  uniform float u_time;
  uniform float u_maxExtrusion;

  void main() {
    vNormal = normal;
    vec3 displacedPosition = position + normal * (u_maxExtrusion - 1.0);
    displacedPosition.xyz += 0.25 * normal * sin(u_time + position.y * 10.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displacedPosition, 1.0);
  }
`

const fragmentShader = `
  uniform float u_time;
  varying vec3 vNormal;

  void main() {
    float intensity = pow(0.5 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
    vec3 colorA = vec3(0.52, 0.65, 0.92);
    vec3 colorB = vec3(0.07, 0.35, 0.55);
    vec3 color = mix(colorA, colorB, abs(sin(u_time)));
    gl_FragColor = vec4(color * intensity, 0.6);
  }
`

export interface GlobalDataSphereProps {
  className?: string
  autoRotateSpeed?: number
  interactive?: boolean
  dotDensity?: number
}

const createSeededRandom = (seed: number) => {
  let value = seed
  return () => {
    value = (value + 0x6d2b79f5) | 0
    let t = Math.imul(value ^ (value >>> 15), 1 | value)
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const GlobalDataSphere: React.FC<GlobalDataSphereProps> = ({
  className,
  autoRotateSpeed = 0.9,
  interactive = true,
  dotDensity = 2,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return

    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 1000)
    camera.position.set(0, 0, 95)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enablePan = false
    controls.enableZoom = false
    controls.enableRotate = true
    controls.autoRotate = true
    controls.autoRotateSpeed = autoRotateSpeed
    controls.enableDamping = true
    controls.enabled = interactive

    const ambientLight = new THREE.AmbientLight(0x0b1f33, 1.5)
    const pointLight = new THREE.PointLight(0x1fc8ff, 15, 200)
    pointLight.position.set(40, 20, 60)
    scene.add(ambientLight, pointLight)

    const disposables: Array<{ dispose: () => void }> = []

    const baseSphere = new THREE.Mesh(
      new THREE.SphereGeometry(26, 64, 64),
      new THREE.MeshStandardMaterial({
        color: 0x051124,
        transparent: true,
        opacity: 0.85,
        roughness: 0.45,
        metalness: 0.1,
      })
    )
    scene.add(baseSphere)
    disposables.push(baseSphere.geometry, baseSphere.material)

    const glowMaterial = new THREE.ShaderMaterial({
      uniforms: {
        u_time: { value: 0 },
        u_maxExtrusion: { value: 1 },
      },
      vertexShader,
      fragmentShader,
      side: THREE.DoubleSide,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const glowSphere = new THREE.Mesh(new THREE.SphereGeometry(27, 64, 64), glowMaterial)
    scene.add(glowSphere)
    disposables.push(glowSphere.geometry, glowMaterial)

    const dotsGeometry = new THREE.BufferGeometry()
    const dotsCount = Math.max(800, Math.floor(1200 * dotDensity))
    const dotPositions = new Float32Array(dotsCount * 3)
    const basePositions = new Float32Array(dotsCount * 3)
    const scatterTargets = new Float32Array(dotsCount * 3)
    const seededRandom = createSeededRandom(1024 + Math.floor(dotDensity * 100))
    for (let i = 0; i < dotsCount; i += 1) {
      const theta = seededRandom() * Math.PI * 2
      const phi = Math.acos(2 * seededRandom() - 1)
      const radius = THREE.MathUtils.lerp(24.5, 27.5, seededRandom())
      const index = i * 3
      const x = radius * Math.sin(phi) * Math.cos(theta)
      const y = radius * Math.cos(phi)
      const z = radius * Math.sin(phi) * Math.sin(theta)
      dotPositions[index] = x
      dotPositions[index + 1] = y
      dotPositions[index + 2] = z
      basePositions[index] = x
      basePositions[index + 1] = y
      basePositions[index + 2] = z
      const direction = new THREE.Vector3(x, y, z).normalize()
      const scatterMagnitude = THREE.MathUtils.lerp(2, 6, seededRandom())
      scatterTargets[index] = x + direction.x * scatterMagnitude
      scatterTargets[index + 1] = y + direction.y * scatterMagnitude
      scatterTargets[index + 2] = z + direction.z * scatterMagnitude
    }
    const dotsAttribute = new THREE.BufferAttribute(dotPositions, 3)
    dotsGeometry.setAttribute('position', dotsAttribute)
    const dotsMaterial = new THREE.PointsMaterial({
      color: 0x33d8ff,
      size: 0.9,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.85,
    })
    const dots = new THREE.Points(dotsGeometry, dotsMaterial)
    dots.rotation.y = Math.PI / 6
    scene.add(dots)
    disposables.push(dotsGeometry, dotsMaterial)

    const orbitGeometry = new THREE.RingGeometry(35, 38, 80)
    const orbitMaterial = new THREE.MeshBasicMaterial({
      color: 0x8d84ff,
      // color: 0x1d84ff,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
    })
    const orbit = new THREE.Mesh(orbitGeometry, orbitMaterial)
    orbit.rotation.x = Math.PI / 4
    orbit.rotation.y = Math.PI / 4
    scene.add(orbit)
    disposables.push(orbitGeometry, orbitMaterial)

    const scatterState = { progress: 0 }
    let scatterTween: gsap.core.Tween | null = null

    const updateDotScatter = (progress: number) => {
      for (let i = 0; i < dotPositions.length; i += 1) {
        dotPositions[i] = THREE.MathUtils.lerp(basePositions[i], scatterTargets[i], progress)
      }
      dotsAttribute.needsUpdate = true
    }

    const animateScatterTo = (target: number) => {
      if (!interactive) return
      scatterTween?.kill()
      scatterTween = gsap.to(scatterState, {
        progress: target,
        duration: target > scatterState.progress ? 0.8 : 0.9,
        ease: target > scatterState.progress ? 'power2.out' : 'power3.out',
        onUpdate: () => updateDotScatter(scatterState.progress),
      })
    }

    const resize = () => {
      const { clientWidth, clientHeight } = container
      if (!clientWidth || !clientHeight) {
        return
      }
      renderer.setSize(clientWidth, clientHeight)
      camera.aspect = clientWidth / clientHeight
      camera.updateProjectionMatrix()
    }
    resize()

    const handlePointerDown = () => {
      if (!interactive) return
      gsap.to(glowMaterial.uniforms.u_maxExtrusion, { value: 1.08, duration: 0.4, ease: 'power2.out' })
      animateScatterTo(1)
    }
    const handlePointerUp = () => {
      gsap.to(glowMaterial.uniforms.u_maxExtrusion, { value: 1, duration: 0.6, ease: 'power3.out' })
      animateScatterTo(0)
    }

    window.addEventListener('resize', resize)
    if (interactive) {
      container.addEventListener('pointerdown', handlePointerDown)
      window.addEventListener('pointerup', handlePointerUp)
    }

    let animationId: number
    const animate = () => {
      glowMaterial.uniforms.u_time.value += 0.01
      controls.autoRotateSpeed = autoRotateSpeed
      controls.enabled = interactive
      controls.update()
      renderer.render(scene, camera)
      animationId = requestAnimationFrame(animate)
    }
    animate()

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', resize)
      if (interactive) {
        container.removeEventListener('pointerdown', handlePointerDown)
        window.removeEventListener('pointerup', handlePointerUp)
      }
      scatterTween?.kill()
      controls.dispose()
      renderer.dispose()
      disposables.forEach((item) => item.dispose())
      scene.clear()
    }
  }, [autoRotateSpeed, dotDensity, interactive])

  return (
    <div ref={containerRef} className={`${styles.globalDataSphere} ${className ?? ''}`}>
      <canvas ref={canvasRef} />
    </div>
  )
}

export default GlobalDataSphere