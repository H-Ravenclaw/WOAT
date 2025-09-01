import { Suspense, useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import SphereGlowVertexShader from "./shaders/sphereGlow/basic.vert"
import SphereGlowFragmentShader from "./shaders/sphereGlow/basic.frag"
import SphereHologramVertexShader from "./shaders/sphereHologram/basic.vert"
import SphereHologramFragmentShader from "./shaders/sphereHologram/basic.frag"

export default function SphereGlow() {
  const uniforms = useRef({
    delta: { value: 0 },
    elapsed: { value: 0 },
  }).current;
  const glowSphereRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    uniforms.delta.value = delta;
    uniforms.elapsed.value = state.clock.getElapsedTime();
    // console.log(uniforms.elasped)
    if (glowSphereRef.current)
      glowSphereRef.current.rotation.y = uniforms.elapsed.value;
  });

  return (
    <>
      <mesh ref={glowSphereRef}>
        <sphereGeometry args={[9, 100, 100]} />
        <shaderMaterial
          vertexShader={SphereGlowVertexShader}
          fragmentShader={SphereGlowFragmentShader}
          uniforms={uniforms}
          transparent={true}
          // wireframe={ true }
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[9.21, 100, 100]} />
        <shaderMaterial
          vertexShader={SphereHologramVertexShader}
          fragmentShader={SphereHologramFragmentShader}
          uniforms={uniforms}
          transparent={true}
          // wireframe={ true }
        />
      </mesh>
    </>
  );
}
