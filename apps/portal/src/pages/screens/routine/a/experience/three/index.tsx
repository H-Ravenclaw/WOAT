import SphereGlow from "@scenes/SphereGlow/index";
import Device from "@/pages/screens/Routine/a/experience/three/device";
import Standbase from "@/pages/screens/Routine/a/experience/three/standbase";

export default function W () {
  return (
    <>
      <group position={[0.2, -2.6, 0]}>
        <SphereGlow />
        <Device />
        <Standbase />
      </group>
    </>
  );
}
