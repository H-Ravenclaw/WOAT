import { Suspense } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment } from "@react-three/drei";
// import { Perf } from 'r3f-perf'
import Placeholder from "@/components/placeholder/Placeholder";
import W from "./three";

export default function Experience() {
  return (
    <>
      <div style={{ width: "100%", height: "100vh", position: "absolute", top: "80px", zIndex: 1 }}>
        <Canvas
          style={{ background: "transparent" }} // 可选，确保父容器也是透明
          gl={{
            alpha: true,
            // toneMapping: THREE.ACESFilmicToneMapping,
            // toneMapping: THREE.LinearToneMapping,
            // toneMapping: THREE.ReinhardToneMapping,
            toneMapping: THREE.CineonToneMapping,
            // toneMapping: THREE.NoToneMapping,
          }}
          shadows
          camera={{
            fov: 75,
            near: 0.1,
            far: 500,
            position: [0, 0, -20],
          }}
        >
          <directionalLight
            castShadow
            position={[1, 1, 1]}
            intensity={4.5}
            shadow-normalBias={0.04}
          />

          <ambientLight intensity={1.5} />

          <OrbitControls
            // makeDefault
            rotateSpeed={0.4} // 默认是1，越小越慢
            minPolarAngle={Math.PI / 2.4 - Math.PI / 6} // 最低视角
            maxPolarAngle={Math.PI / 2 + Math.PI / 6} // 最高视角
            minDistance={12}
            maxDistance={22}
            enablePan={false}
            target={[0, -4, 0]}
          />

          {/* <Perf position="top-left" /> */}

          <Suspense fallback={<Placeholder position-y={1} />}>
            <Environment
              files={`${import.meta.env.BASE_URL}textures/HDR/autumn_park_4k.hdr`}
              background
              backgroundIntensity={1}
              environmentIntensity={1}
            />
            <W />
          </Suspense>

          {/* <color attach="background" args={ [ "#222233" ] } /> */}
        </Canvas>
      </div>
    </>
  );
}
