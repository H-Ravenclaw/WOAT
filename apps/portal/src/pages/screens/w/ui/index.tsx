import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useIotDeviceManager } from "@shared/hooks/useIotDeviceManager";
import Header from "@/pages/screens/w/ui/header";
import Left from "@/pages/screens/w/ui/left";
import Right from "@/pages/screens/w/ui/right";
import CenterOutline from "@/pages/screens/w/ui/centeroutline";
import Records from "@/pages/screens/w/ui/records";
import Styles from "./style.module.scss"
import "./style.scss";

export default function UI() {
  const [revealRecords, setRevealRecord] = useState(false);
  const [closingRecords, setClosingRecords] = useState(false);

  // 使用高层抽象管理所有 IoT 数据和 WebSocket 连接
  const {
    deviceData,
    keyPoint,
    loading,
    error,
    isConnected,
    realtimeMap,
  } = useIotDeviceManager({
    autoConnect: true,
    onStatusChange: (status) => {
      // 设备状态变化处理
    },
    onError: (error) => {
      // 设备错误处理
    }
  });

  useEffect(() => {
    // 仅在此页面隐藏 body 滚动条
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    
    return () => {
      // 组件卸载时恢复原始滚动条状态
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  const showRecords = () => {
    if (revealRecords || closingRecords) return;
    setRevealRecord(true);
  };

  const closeRecords = () => {
    if (closingRecords || !revealRecords) return;
    setClosingRecords(true);
    requestAnimationFrame(() => {
      setRevealRecord(false);
      setTimeout(() => setClosingRecords(false), 200);
    });
  };

  if (loading) {
    return (
      <div className="screen_w_ui">
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          color: 'white'
        }}>
          加载设备数据中...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="screen_w_ui">
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          color: 'red'
        }}>
          加载失败: {error.message}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="screen_w_ui">
        <Header />
        <div className={ Styles.container}>
          <div>
            <Left
              productName={deviceData?.productName}
              deviceName={deviceData?.name}
              deviceUid={deviceData?.uid}
              status={deviceData?.status}
              keyPoint={keyPoint}
              showRecords={showRecords}
              realtimeMap={realtimeMap}
            />
          </div>
          <div>
            <CenterOutline />
          </div>
          <div>
            <Right realtimeMap={realtimeMap} />
          </div>
        </div>
        {revealRecords
          ? createPortal(
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  zIndex: 9,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <div
                  style={{
                    background: "rgba(0,0,0,0.5)",
                    position: "absolute",
                    inset: 0,
                  }}
                />
                <div style={{ position: "relative", zIndex: 1 }}>
                  <Records
                    deviceUid={deviceData?.uid}
                    deviceName={deviceData?.name}
                    keyPoint={keyPoint}
                    close={closeRecords}
                  />
                </div>
              </div>,
              document.body
            )
          : null}
      </div>
    </>
  );
}
