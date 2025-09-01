import { useRef, useEffect, useMemo, Suspense } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { useThree, useFrame, useLoader } from "@react-three/fiber";
import { useControls, button as LButton } from "leva";
// import deviceVertexShader from "../../shaders/device/vertex.glsl"
// import deviceFragmentShader from "../../shaders/device/fragment.glsl"

export default function Device() {
  /* load model */
  const deviceModel = useLoader(GLTFLoader, "/models/device/device.gltf");

  /* 声明 */
  const meshRef = useRef<THREE.Mesh | null>(null);

  /* 声明 Earth Mesh Material uniforms */
  const uniforms = useRef({
    resolution: {
      value: new THREE.Vector2(window.innerWidth, window.innerHeight),
    },
    delta: { value: 0 },
    elapsed: { value: 0 },
  }).current;

  // useEffect(() =>
  // {
  //   deviceModel.scene.traverse((child) => {
  //     if (child.isMesh) {
  //       child.material = new THREE.ShaderMaterial({
  //         vertexShader: deviceVertexShader,
  //         fragmentShader: deviceFragmentShader,
  //         uniforms: uniforms,
  //       });
  //     }
  //   })
  // }, [ deviceModel ])

  useEffect(() => {
    // if (meshRef.current) meshRef.current.position.set(-3, -6.5, 0) // 平移
  });

  /* Animation */
  useFrame((state, delta) => {
    uniforms.delta.value = delta;
    uniforms.elapsed.value = state.clock.getElapsedTime();
    // earth rotation
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.2;
    }
  });

  return (
    <>
      {/* Device Model */}
      <primitive
        ref={meshRef}
        object={deviceModel.scene}
        position={[0, -6.5, 0]}
        scale={1.0}
      />
    </>
  );
}
