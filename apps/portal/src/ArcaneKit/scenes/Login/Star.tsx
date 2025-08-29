import { useMemo } from "react";
import starsVertexShader from "../../shaders/stars/vertex.glsl";
import starsFragmentShader from "../../shaders/stars/fragment.glsl";

export default function Stars() {
  const starCount = 5000;
  const positions = useMemo(() => {
    const pos = [];
    for (let i = 0; i < starCount; i++) {
      const r = 80 + Math.random() * 20;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos.push(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi)
      );
    }
    return new Float32Array(pos);
  }, []);

  return (
    <>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        {/* <shaderMaterial
        vertexShader={ starsVertexShader }
        fragmentShader={ starsFragmentShader }
        color="white"
        size={ 0.3 }
        sizeAttenuation
      /> */}
        <pointsMaterial color="white" size={0.3} sizeAttenuation />
      </points>
    </>
  );
}
