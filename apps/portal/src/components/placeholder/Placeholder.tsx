import * as THREE from "three";

export default function Placeholder(props: THREE.Mesh["userData"]) {
  return (
    <mesh {...props}>
      <boxGeometry args={[0.5, 0.5, 0.5, 2, 2, 2]} />
      <meshBasicMaterial wireframe color="red" />
    </mesh>
  );
}
