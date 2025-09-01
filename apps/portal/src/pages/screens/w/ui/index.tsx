import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import iotScreenService, { DeviceData } from "@/services/iotScreenService";
import { useIotRealtime } from "@/hooks/useIotRealtime";
import Header from "@/pages/screens/w/ui/header";
import Left from "@/pages/screens/w/ui/left";
import Right from "@/pages/screens/w/ui/right";
import CenterOutline from "@/pages/screens/w/ui/centeroutline";
import Records from "@/pages/screens/w/ui/records";
import "./style.scss";

export default function UI() {
  const [deviceData, setDeviceData] = useState<DeviceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [revealRecords, setRevealRecord] = useState(false);
  const [closingRecords, setClosingRecords] = useState(false);
  const [keyPoint, setKeyPoint] = useState<string>("");

  // 使用 IoT 实时数据 hook
  const { isConnected, realtimeMap, connect } = useIotRealtime({
    onStatusChange: (status) => {
      setDeviceData((prev) => (prev ? { ...prev, status } : prev));
    }
  });

  useEffect(() => {
    initPageData();
    
    // 仅在此页面隐藏 body 滚动条
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    
    return () => {
      // 组件卸载时恢复原始滚动条状态
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  const initPageData = async () => {
    try {
      setLoading(true);
      
      // 获取设备信息
      const data = await iotScreenService.getDeviceInfo();
      setDeviceData({ ...data, status: isConnected ? "online" : "offline" });
      
      // 获取面板详情
      const collectdata = await iotScreenService.getPanelDetail(data.id);
      
      // 获取关键点
      const keyPoint = await iotScreenService.getModelKeyPoint(data.uid);
      setKeyPoint(keyPoint);
      
      // 连接 WebSocket
      if (data.uid) {
        connect(data.uid, collectdata);
      }
    } catch (error) {
      console.error("Failed to fetch devices:", error);
    } finally {
      setLoading(false);
    }
  };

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

  return (
    <>
      <div className="screen_w_ui">
        <Header />
        <Left
          productName={deviceData?.productName}
          deviceName={deviceData?.name}
          deviceUid={deviceData?.uid}
          status={deviceData?.status}
          keyPoint={keyPoint}
          showRecords={showRecords}
          realtimeMap={realtimeMap}
        />
        <Right realtimeMap={realtimeMap} />
        <CenterOutline />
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
