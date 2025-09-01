import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import glowplaneVertexShader from "../../shaders/standbase/glowplane/vertex.glsl";
import glowplaneFragmentShader from "../../shaders/standbase/glowplane/fragment.glsl";

export default function Standbase() {
  /* Leva useControls */
  const { lightline } = {
    lightline: "hsla(192.18, 96%, 73%)",
  };

  /* 声明 */
  const groupRef = useRef(null);

  /* 声明 Earth Mesh Material uniforms */
  const uniforms = useRef({
    delta: { value: 0 },
    elapsed: { value: 0 },
    uLightline: { value: new THREE.Color(lightline) },
  }).current;

  /* Animation */
  useFrame((state, delta) => {
    uniforms.delta.value = delta;
    uniforms.elapsed.value = state.clock.getElapsedTime();
    uniforms.uLightline.value.set(lightline);
  });

  return (
    <>
      <group position={[0, -10, 0]} ref={groupRef}>
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[3.4, 3.5, 0.3, 64]} />
          <meshStandardMaterial
            side={THREE.DoubleSide}
            transparent={true}
            color={"#222222"}
          />
        </mesh>
        <mesh position={[0, -0.2, 0]}>
          <cylinderGeometry args={[3.5, 3.5, 0.2, 64]} />
          <shaderMaterial
            vertexShader={glowplaneVertexShader}
            fragmentShader={glowplaneFragmentShader}
            side={THREE.DoubleSide}
            transparent={true}
            uniforms={uniforms}
          />
        </mesh>
        <mesh position={[0, -1, 0]}>
          <cylinderGeometry args={[3.5, 4, 1.6, 64]} />
          <meshStandardMaterial
            side={THREE.DoubleSide}
            transparent={true}
            color={"#222222"}
          />
        </mesh>
        <mesh position={[0, -2, 0]}>
          {/* <circleGeometry args={ [ 7, ] } /> */}
          <boxGeometry args={[12.5, 0.2, 12.5]} />
          <meshStandardMaterial
            side={THREE.DoubleSide}
            transparent={true}
            color={"#111111"}
          />
        </mesh>
        <mesh position={[0, -2.16, 0]}>
          <boxGeometry args={[12.5, 0.1, 12.5]} />
          {/* <circleGeometry args={ [ 7, ] } /> */}
          <shaderMaterial
            vertexShader={glowplaneVertexShader}
            fragmentShader={glowplaneFragmentShader}
            side={THREE.DoubleSide}
            transparent={true}
            uniforms={uniforms}
          />
        </mesh>
        <mesh position={[0, -2.32, 0]}>
          {/* <circleGeometry args={ [ 7, ] } /> */}
          <boxGeometry args={[12.5, 0.2, 12.5]} />
          <meshStandardMaterial
            side={THREE.DoubleSide}
            transparent={true}
            color={"#111111"}
          />
        </mesh>
      </group>
    </>
  );
}
