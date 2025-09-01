import Device from "@/pages/screens/w/experience/three/device";
import Standbase from "@/pages/screens/w/experience/three/standbase";

export default function W() {
  return (
    <>
      <group position={[0, -3, 0]}>
        <Device />
        <Standbase />
      </group>
    </>
  );
}
