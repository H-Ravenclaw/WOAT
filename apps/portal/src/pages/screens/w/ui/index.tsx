import { useEffect, useState } from "react";
import { useIotDeviceManager } from "@shared/hooks/useIotDeviceManager";
import { useHistoryRecordsController } from "@shared/hooks";
import { iotService, RecordEntry, RequestRecordsParams } from "@shared/services/iot";
import dayjs from "dayjs";
import HistoryRecordsModal from "@/components/HistoryRecordsModal";
import Header from "@/pages/screens/w/ui/header";
import Left from "@/pages/screens/w/ui/left";
import Right from "@/pages/screens/w/ui/right";
import CenterOutline from "@/pages/screens/w/ui/centeroutline";
import Styles from "./style.module.scss"
import "./style.scss";

export default function UI() {
  const [closingRecords, setClosingRecords] = useState(false);
  const [historicalRecords, setHistoricalRecords] = useState<RecordEntry[]>([]);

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

  const historyRecordsController = useHistoryRecordsController({
    uid: deviceData?.uid,
    keyPoint,
    defaultRangeHours: 24,
  });

  // 统一的历史数据获取函数
  const fetchHistoricalData = async (deviceUid: string, keyPoint: string) => {
    try {
      const startTime = dayjs().startOf("day").valueOf();
      const endTime = dayjs().endOf("day").valueOf();

      const params: RequestRecordsParams = {
        startTimestamp: String(startTime),
        endTimestamp: String(endTime),
        uid: deviceUid,
        current: 1,
        size: 999,
        order: "desc",
        keyPoint,
      };
      
      const recordsInfo = await iotService.getCollectDataPageList(params);
      setHistoricalRecords(recordsInfo.records);
    } catch (error) {
      console.error("Failed to fetch historical data:", error);
      setHistoricalRecords([]);
    }
  };

  // 定期获取历史数据
  useEffect(() => {
    if (!deviceData?.uid || !keyPoint) return;

    // 立即获取一次
    fetchHistoricalData(deviceData.uid, keyPoint);

    // 每10分钟更新一次
    const timer = setInterval(() => {
      fetchHistoricalData(deviceData.uid, keyPoint);
    }, 10 * 60 * 1000);

    return () => clearInterval(timer);
  }, [deviceData?.uid, keyPoint]);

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
    if (historyRecordsController.state.visible || closingRecords) return;
    historyRecordsController.actions.open();
  };

  const closeRecords = () => {
    if (closingRecords || !historyRecordsController.state.visible) return;
    setClosingRecords(true);
    requestAnimationFrame(() => {
      historyRecordsController.actions.close();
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
              historicalRecords={historicalRecords}
            />
          </div>
          <div>
            <CenterOutline />
          </div>
          <div>
            <Right realtimeMap={realtimeMap} />
          </div>
        </div>
        {historyRecordsController.state.visible
          ? <HistoryRecordsModal
              deviceUid={deviceData?.uid}
              deviceName={deviceData?.name}
              keyPoint={keyPoint}
              onClose={closeRecords}
              {...historyRecordsController}
            />
          : null}
      </div>
    </>
  );
}
