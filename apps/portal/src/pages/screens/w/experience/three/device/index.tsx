import { useRef, useEffect, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { useThree, useFrame, useLoader } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import gsap from "gsap";

// 部件信息配置
const PART_INFO: Record<string, { name: string; description: string; specs?: string }> = {
  'sensor': { 
    name: '传感器模块', 
    description: '温湿度传感器，实时监测环境数据',
    specs: '精度: ±0.3°C, ±2%RH'
  },
  'antenna': { 
    name: '通信天线', 
    description: '无线通信模块，支持WiFi/4G连接',
    specs: '频段: 2.4GHz/5GHz'
  },
  'housing': { 
    name: '设备外壳', 
    description: '防护外壳，IP65防护等级',
    specs: '材质: ABS工程塑料'
  },
  'default': { 
    name: '设备部件', 
    description: '点击查看详细信息'
  }
};

interface PartInfo {
  name: string;
  description: string;
  specs?: string;
  position: THREE.Vector3;
}

export default function Device() {
  const { camera, gl, scene, controls } = useThree();
  const deviceModel = useLoader(GLTFLoader, "/models/device/device.gltf");
  
  const meshRef = useRef<THREE.Group | null>(null);
  const raycaster = useRef(new THREE.Raycaster());
  const mouse = useRef(new THREE.Vector2());
  
  const [selectedPart, setSelectedPart] = useState<PartInfo | null>(null);
  const [hoveredPart, setHoveredPart] = useState<THREE.Object3D | null>(null);
  
  // 存储原始材质和相机状态
  const originalMaterials = useRef<Map<THREE.Object3D, THREE.Material | THREE.Material[]>>(new Map());
  const originalCameraPosition = useRef(new THREE.Vector3());
  const originalCameraTarget = useRef(new THREE.Vector3());
  const isAnimating = useRef(false);

  const uniforms = useRef({
    resolution: {
      value: new THREE.Vector2(window.innerWidth, window.innerHeight),
    },
    delta: { value: 0 },
    elapsed: { value: 0 },
  }).current;

  // 保存初始相机状态
  useEffect(() => {
    originalCameraPosition.current.copy(camera.position);
    if (controls && (controls as OrbitControls).target) {
      originalCameraTarget.current.copy((controls as OrbitControls).target);
    }
  }, [camera, controls]);

  // 创建高亮材质
  const createHighlightMaterial = (originalMaterial: THREE.Material) => {
    if (originalMaterial instanceof THREE.MeshStandardMaterial) {
      return new THREE.MeshStandardMaterial({
        ...originalMaterial,
        emissive: new THREE.Color(0x00ffff),
        emissiveIntensity: 0.3,
        transparent: true,
        opacity: 0.8
      });
    }
    return originalMaterial;
  };

  // 获取部件信息
  const getPartInfo = (object: THREE.Object3D): string => {
    const name = object.name.toLowerCase();
    for (const key in PART_INFO) {
      if (name.includes(key)) {
        return key;
      }
    }
    return 'default';
  };

  // 计算相机聚焦位置
  const calculateCameraFocus = (targetPosition: THREE.Vector3, object: THREE.Object3D) => {
    // 获取物体的包围盒
    const box = new THREE.Box3().setFromObject(object);
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    
    // 计算合适的距离
    const distance = maxDim * 3; // 根据物体大小调整距离
    
    // 计算相机位置（从目标位置向外偏移）
    const direction = new THREE.Vector3()
      .subVectors(camera.position, targetPosition)
      .normalize();
    
    const newCameraPosition = new THREE.Vector3()
      .copy(targetPosition)
      .add(direction.multiplyScalar(distance));
    
    return {
      position: newCameraPosition,
      target: targetPosition
    };
  };

  // 相机聚焦动画
  const focusOnPart = (targetPosition: THREE.Vector3, object: THREE.Object3D) => {
    if (isAnimating.current) return;
    
    isAnimating.current = true;
    const focus = calculateCameraFocus(targetPosition, object);
    
    // 使用 GSAP 创建平滑的相机动画
    const duration = 1.5;
    
    gsap.to(camera.position, {
      x: focus.position.x,
      y: focus.position.y,
      z: focus.position.z,
      duration,
      ease: "power2.inOut",
      onComplete: () => {
        isAnimating.current = false;
      }
    });
    
    // 如果有 OrbitControls，同时动画目标点
    if (controls && (controls as OrbitControls).target) {
      gsap.to((controls as OrbitControls).target, {
        x: focus.target.x,
        y: focus.target.y,
        z: focus.target.z,
        duration,
        ease: "power2.inOut",
        onUpdate: () => {
          (controls as OrbitControls).update();
        }
      });
    }
  };

  // 重置相机到初始位置
  const resetCamera = () => {
    if (isAnimating.current) return;
    
    isAnimating.current = true;
    const duration = 1.2;
    
    gsap.to(camera.position, {
      x: originalCameraPosition.current.x,
      y: originalCameraPosition.current.y,
      z: originalCameraPosition.current.z,
      duration,
      ease: "power2.inOut",
      onComplete: () => {
        isAnimating.current = false;
      }
    });
    
    if (controls && (controls as OrbitControls).target) {
      gsap.to((controls as OrbitControls).target, {
        x: originalCameraTarget.current.x,
        y: originalCameraTarget.current.y,
        z: originalCameraTarget.current.z,
        duration,
        ease: "power2.inOut",
        onUpdate: () => {
          (controls as OrbitControls).update();
        }
      });
    }
  };

  // 高亮部件
  const highlightPart = (object: THREE.Object3D) => {
    if (object instanceof THREE.Mesh && object.material) {
      // 保存原始材质
      if (!originalMaterials.current.has(object)) {
        originalMaterials.current.set(object, object.material);
      }
      
      // 应用高亮材质
      if (Array.isArray(object.material)) {
        object.material = object.material.map(mat => createHighlightMaterial(mat));
      } else {
        object.material = createHighlightMaterial(object.material);
      }
    }
  };

  // 恢复部件原始材质
  const restorePart = (object: THREE.Object3D) => {
    if (object instanceof THREE.Mesh && originalMaterials.current.has(object)) {
      object.material = originalMaterials.current.get(object)!;
    }
  };

  // 处理点击事件
  const handleClick = (event: MouseEvent) => {
    const rect = gl.domElement.getBoundingClientRect();
    mouse.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.current.setFromCamera(mouse.current, camera);
    
    if (meshRef.current) {
      const intersects = raycaster.current.intersectObjects(meshRef.current.children, true);
      
      if (intersects.length > 0) {
        const clickedObject = intersects[0].object;
        const partKey = getPartInfo(clickedObject);
        const partInfo = PART_INFO[partKey];
        
        // 恢复之前选中的部件
        if (hoveredPart && hoveredPart !== clickedObject) {
          restorePart(hoveredPart);
        }
        
        // 高亮新选中的部件
        highlightPart(clickedObject);
        setHoveredPart(clickedObject);
        
        // 相机聚焦到点击的部件
        focusOnPart(intersects[0].point, clickedObject);
        
        // 设置部件信息
        setSelectedPart({
          ...partInfo,
          position: intersects[0].point
        });
      } else {
        // 点击空白处，取消选择并重置相机
        if (hoveredPart) {
          restorePart(hoveredPart);
          setHoveredPart(null);
        }
        setSelectedPart(null);
        resetCamera();
      }
    }
  };

  // 处理鼠标移动事件（悬停效果）
  const handleMouseMove = (event: MouseEvent) => {
    const rect = gl.domElement.getBoundingClientRect();
    mouse.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.current.setFromCamera(mouse.current, camera);
    
    if (meshRef.current) {
      const intersects = raycaster.current.intersectObjects(meshRef.current.children, true);
      
      if (intersects.length > 0) {
        gl.domElement.style.cursor = 'pointer';
      } else {
        gl.domElement.style.cursor = 'default';
      }
    }
  };

  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener('click', handleClick);
    canvas.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      canvas.removeEventListener('click', handleClick);
      canvas.removeEventListener('mousemove', handleMouseMove);
    };
  }, [gl.domElement, camera]);

  useEffect(() => {
    // 遍历模型，保存所有材质
    if (deviceModel.scene) {
      deviceModel.scene.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material) {
          originalMaterials.current.set(child, child.material);
        }
      });
    }
  }, [deviceModel]);

  useFrame((state, delta) => {
    uniforms.delta.value = delta;
    uniforms.elapsed.value = state.clock.getElapsedTime();
    
    if (meshRef.current && !isAnimating.current) {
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
      
      {/* 部件信息显示 */}
      {selectedPart && (
        <Html
          position={selectedPart.position}
          distanceFactor={10}
          occlude={false}
        >
          <div style={{
            background: 'rgba(0, 0, 0, 0.8)',
            color: 'white',
            padding: '12px 16px',
            borderRadius: '8px',
            border: '2px solid #00ffff',
            minWidth: '200px',
            fontSize: '14px',
            fontFamily: 'Arial, sans-serif',
            boxShadow: '0 4px 12px rgba(0, 255, 255, 0.3)',
            backdropFilter: 'blur(4px)',
            transform: 'translate(-50%, -120%)',
            pointerEvents: 'none'
          }}>
            <div style={{ 
              fontSize: '16px', 
              fontWeight: 'bold', 
              color: '#00ffff',
              marginBottom: '8px'
            }}>
              {selectedPart.name}
            </div>
            <div style={{ 
              marginBottom: selectedPart.specs ? '8px' : '0',
              lineHeight: '1.4'
            }}>
              {selectedPart.description}
            </div>
            {selectedPart.specs && (
              <div style={{ 
                fontSize: '12px', 
                color: '#cccccc',
                fontStyle: 'italic'
              }}>
                {selectedPart.specs}
              </div>
            )}
          </div>
        </Html>
      )}
    </>
  );
}
