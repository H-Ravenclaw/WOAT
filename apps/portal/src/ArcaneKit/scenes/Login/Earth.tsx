import { useRef, useEffect, useMemo } from "react";
import * as THREE from "three";
import { useFrame, useLoader } from "@react-three/fiber";
// import { useControls } from 'leva'
import earthVertexShader from "./shaders/earth/vertex.glsl";
import earthFragmentShader from "./shaders/earth/fragment.glsl";
import atmosphereVertexShader from "./shaders/atmosphere/vertex.glsl";
import atmosphereFragmentShader from "./shaders/atmosphere/fragment.glsl";

const assetsURL = import.meta.env.BASE_URL;

export default function Earth() {
  // const { gl: renderer } = useThree();
  // console.log(renderer.capabilities.getMaxAnisotropy());

  /* load textures */
  const earthDayTexture = useLoader(
    THREE.TextureLoader,
    "/textures/earth/day.jpg"
  );
  const earthNightTexture = useLoader(
    THREE.TextureLoader,
    "/textures/earth/night.jpg"
  );
  const earthSpecularCloudsTexture = useLoader(
    THREE.TextureLoader,
    "/textures/earth/specularClouds.jpg"
  );

  /* textures setup */
  // earthDayTexture.colorSpace = THREE.SRGBColorSpace
  earthDayTexture.anisotropy = 8;
  earthNightTexture.anisotropy = 8;
  earthSpecularCloudsTexture.anisotropy = 8;

  /* Leva useControls */
  /*
  const { phi, theta, atmosphereDayColor, atmosphereTwilightColor, } = useControls("Earth", {
    // const { phi, theta, atmosphereDayColor, atmosphereTwilightColor, } = {
    phi: {
      value: Math.PI * 0.4,
      min: 0,
      max: Math.PI,
      step: 0.01,
    },
    theta: {
      value: - 1.5,
      min: -Math.PI,
      max: Math.PI,
      step: 0.01,
    },
    // color: 'hsla(100deg, 100%, 50%, 0.5)',
    atmosphereDayColor: "#00aaff",
    atmosphereTwilightColor: "#ff6600",
  })
  */

  /* 硬编码的光照位置和颜色值 */
  const phi = Math.PI * 0.4;
  const theta = -1.5;
  const atmosphereDayColor = "#00aaff";
  const atmosphereTwilightColor = "#ff6600";

  /* 声明 */
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const meshRef = useRef<THREE.Mesh | null>(null);
  const debugSunRef = useRef<THREE.Mesh | null>(null);
  const earthPosition: [number, number, number] = [0, 0, 0];

  /* create Geometry of Earth & Atmosphere */
  const sphereGeometry = useMemo(() => new THREE.SphereGeometry(1, 64, 64), []);

  /* 声明 Earth Mesh Material uniforms */
  const uniforms = useRef({
    resolution: {
      value: new THREE.Vector2(window.innerWidth, window.innerHeight),
    },
    delta: { value: 0 },
    elapsedTime: { value: 0 },
    uSunDirection: { value: new THREE.Vector3(0, 0, 1) },
    uAtmosphereDayColor: new THREE.Uniform(new THREE.Color(atmosphereDayColor)),
    uAtmosphereTwilightColor: new THREE.Uniform(
      new THREE.Color(atmosphereTwilightColor)
    ),

    toneMappingExposure: { value: 1.0 },
    uDayTexture: { value: earthDayTexture },
    uNightTexture: { value: earthNightTexture },
    uSpecularCloudsTexture: { value: earthSpecularCloudsTexture },
  }).current;

  /* Sun */
  const updateSun = () => {
    // const sunSpherical = new THREE.Spherical(1, phi, theta);
    const sunSpherical = new THREE.Spherical(1, phi, theta);
    const newSunDirection = new THREE.Vector3().setFromSpherical(sunSpherical);
    if (debugSunRef.current)
      debugSunRef.current.position.copy(newSunDirection).multiplyScalar(1.8);

    uniforms.uSunDirection.value.copy(newSunDirection);
  };
  useEffect(() => {
    updateSun();
  }, [
    phi,
    theta,
    earthDayTexture,
    earthNightTexture,
    earthSpecularCloudsTexture,
  ]);

  /* Animation */
  useFrame((state, delta) => {
    uniforms.delta.value = delta;
    uniforms.elapsedTime.value = state.clock.getElapsedTime();
    uniforms.uAtmosphereDayColor.value.set(atmosphereDayColor);
    uniforms.uAtmosphereTwilightColor.value.set(atmosphereTwilightColor);
    // earth rotation
    if (meshRef.current) meshRef.current.rotation.y += delta * 0.12;
  });

  return (
    <>
      {/* Earth Mesh */}
      <mesh geometry={sphereGeometry} ref={meshRef} position={earthPosition}>
        <shaderMaterial
          vertexShader={earthVertexShader}
          fragmentShader={earthFragmentShader}
          uniforms={uniforms}
          ref={materialRef}
          // onBeforeCompile={ shader => {
          //   shader.defines.TONE_MAPPING = '';
          //   // shader.defines.ACES_FILMIC_TONE_MAPPING = '';
          //   shader.defines.LINEAR_TONE_MAPPING = '';
          //   shader.fragmentShader = shader.fragmentShader.replace(
          //     '#include <dithering_fragment>',
          //     `
          //     #include <tonemapping_fragment>
          //     #include <colorspace_fragment>
          //     #include <dithering_fragment>
          //     `
          //   )
          // }}
        />
      </mesh>

      {/* Atmosphere */}
      <mesh position={earthPosition} scale={1.04}>
        <primitive object={sphereGeometry} />
        <shaderMaterial
          vertexShader={atmosphereVertexShader}
          fragmentShader={atmosphereFragmentShader}
          side={THREE.BackSide}
          transparent={true}
          uniforms={uniforms}
        />
      </mesh>
      {/* debug sun */}
      {/* <mesh ref={ debugSunRef }>
      <icosahedronGeometry args={ [ 0.1, 2 ] } />
      <meshBasicMaterial />
    </mesh> */}
    </>
  );
}
