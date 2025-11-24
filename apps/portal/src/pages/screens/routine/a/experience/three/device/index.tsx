import { useMemo, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { useFrame, useLoader } from "@react-three/fiber";

export default function Device() {
  const modelPath = useMemo(() => {
    const base = import.meta.env.BASE_URL || "/";
    return `${base.endsWith("/") ? base : `${base}/`}models/device/device.gltf`;
  }, []);

  const deviceModel = useLoader(GLTFLoader, modelPath);
  const meshRef = useRef<THREE.Group | null>(null);

  const uniforms = useRef({
    resolution: {
      value: new THREE.Vector2(window.innerWidth, window.innerHeight),
    },
    delta: { value: 0 },
    elapsed: { value: 0 },
  }).current;

  useFrame((state, delta) => {
    uniforms.delta.value = delta;
    uniforms.elapsed.value = state.clock.getElapsedTime();
    
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.2;
    }
  });

  return (
    <primitive
      ref={meshRef}
      object={deviceModel.scene}
      position={[0, -6.5, 0]}
      scale={1.0}
    />
  );
}
