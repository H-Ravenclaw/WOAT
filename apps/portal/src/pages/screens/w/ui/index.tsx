import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { httpClient } from "@shared/core/http";
import Header from "@/pages/screens/w/ui/header";
import Left from "@/pages/screens/w/ui/left";
import Right from "@/pages/screens/w/ui/right";
import CenterOutline from "@/pages/screens/w/ui/centeroutline";
import Records from "@/pages/screens/w/ui/records";
import "./style.scss";

import { DeviceData, DeviceAttr } from "./types";

const fetchDeviceInfo = (): Promise<DeviceData> =>
  new Promise((resolve, reject) => {
    type RecordItem = {
      deviceType: string;
      productName?: string;
      name: string;
      uid: string;
      id: string;
      status: string;
    };
    httpClient
      .get<{ records: Array<RecordItem> }>("/iot/device/view")
      .then((res) => {
        console.log(res)
        if (res && res.records && res.records.length > 0) {
          const index = res.records.findIndex(
            (item: RecordItem) => item.deviceType === "Child"
          );
          const { productName, name, uid, id, status } = res.records[index];
          resolve({ productName, name, uid, id, status });
        } else {
          reject(new Error("No device data found"));
        }
      })
      .catch(reject);
  });
const fetchCollectData = (
  deviceID: string
): Promise<Record<string, DeviceAttr>> =>
  new Promise((resolve, reject) => {
    const params = { deviceId: deviceID };
    httpClient
      .get<{ attrs: Array<DeviceAttr> }>("/iot/panels/detail", { params })
      .then((res) => {
        if (res && res.attrs && res.attrs.length > 0) {
          const realtimeMap: Record<string, DeviceAttr> = {};
          res.attrs.forEach((item: DeviceAttr, index: number) => {
            realtimeMap[item.field] = item;
          });
          resolve(realtimeMap);
        } else {
          reject(new Error("No device data found"));
        }
      })
      .catch(reject);
  });
const getKeyPoint = (uid: string): Promise<string> =>
  new Promise((resolve, reject) => {
    httpClient
      .get<string>("/iot/modelApi/getSize", { params: { uid } })
      .then((res) => {
        if (res) {
          resolve(res);
        } else {
          reject(new Error("No device data found"));
        }
      })
      .catch(reject);
  });

// 定时轮询设备在线状态已移除，在线状态完全由 WebSocket 维护

export default function UI() {
  const [deviceData, setDeviceData] = useState<DeviceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [revealRecords, setRevealRecord] = useState(false);
  const [closingRecords, setClosingRecords] = useState(false);
  // 3. 指定 realtimeMap 的类型
  const [realtimeMap, setRealtimeMap] = useState<Record<string, DeviceAttr>>(
    {}
  );
  const [keyPoint, setKeyPoint] = useState<string>("");
  // 持有 WebSocket 引用，便于清理
  const statusWsRef = useRef<WebSocket | null>(null);
  const realtimeWsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    initPageData();
    // 组件卸载时关闭 socket 连接
    return () => {
      try {
        statusWsRef.current?.close();
      } catch {}
      statusWsRef.current = null;
      try {
        realtimeWsRef.current?.close();
      } catch {}
      realtimeWsRef.current = null;
    };
  }, []);

  const initPageData = async () => {
    try {
      setLoading(true);
      const data = await fetchDeviceInfo();
      // 初始加载时，状态交给 socket 维护
      setDeviceData((prev) => ({ ...data, status: prev?.status ?? "offline" }));
      const collectdata = await fetchCollectData(data.id);
      setRealtimeMap(collectdata);
      if (data && data.uid) {
        // type=2: 仅维护在线/离线
        socket(data.uid, collectdata);
        // type=3: 实时要素数据
        socketRealtime(data.uid, collectdata);
      }
      const keyPoint = await getKeyPoint(data.uid);
      setKeyPoint(keyPoint);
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
    // 延迟到下一帧再关闭，防止点击穿透到下方“历史数据”按钮
    requestAnimationFrame(() => {
      setRevealRecord(false);
      setTimeout(() => setClosingRecords(false), 200);
    });
  };
  // 4. 用 console.log 替换 log，并由 socket 事件维护在线状态
  const socketOpenCB = (event: Event) => {
    setDeviceData((prev) => (prev ? { ...prev, status: "online" } : prev));
  };
  // 5. 明确 event 类型为 MessageEvent；使用函数式更新，确保重渲染稳定
  const socketMessageCB = (event: MessageEvent) => {
    const response = JSON.parse(event.data);
    if (typeof response == "object") {
      const { type, value: data } = response as {
        type?: string;
        value?: Record<string, any>;
      };
      if (type === "model" && data) {
        setRealtimeMap((prev) => {
          const next: Record<string, DeviceAttr> = { ...prev };
          for (const key in data) {
            const prevItem = next[key] || ({} as DeviceAttr);
            next[key] = { ...prevItem, ...data[key] } as DeviceAttr;
          }
          return next;
        });
      }
    }
  };
  const socketCloseCB = (event: Event) => {
    console.log("socket close", event);
    setDeviceData((prev) => (prev ? { ...prev, status: "offline" } : prev));
  };
  const socketErrorCB = (event: Event) => {
    console.log("socket error", event);
    setDeviceData((prev) => (prev ? { ...prev, status: "offline" } : prev));
  };
  // 6. socket 函数参数类型补全
  const socket = (uid: string, realtimeMap: Record<string, DeviceAttr>) => {
    const base = (import.meta as any).env?.VITE_IOT_WS_STATUS_URL || (import.meta as any).env?.VITE_IOT_WS_URL || "ws://192.168.0.88/ws/iot/realtime";
    const ws = new WebSocket(`${base}?uid=${uid}&type=2`);
    statusWsRef.current = ws;
    ws.addEventListener("open", socketOpenCB);
    ws.addEventListener("message", (event) => {
      socketMessageCB(event as MessageEvent);
    });
    ws.addEventListener("close", socketCloseCB);
    ws.addEventListener("error", socketErrorCB);
  };

  // 实时要素数据 socket（type=3）
  const socketRealtime = (
    uid: string,
    realtimeMap: Record<string, DeviceAttr>
  ) => {
    const base = (import.meta as any).env?.VITE_IOT_WS_REALTIME_URL || (import.meta as any).env?.VITE_IOT_WS_URL || "ws://192.168.0.88/ws/iot/realtime";
    const ws = new WebSocket(`${base}?uid=${uid}&type=3`);
    realtimeWsRef.current = ws;
    ws.addEventListener("message", (event) => {
      socketMessageCB(event as MessageEvent);
    });
    ws.addEventListener("error", (event) => {
      console.log("realtime socket error", event);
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
                  // onMouseDown={ e => { e.stopPropagation(); closeRecords(); } }
                />
                <div
                  style={{ position: "relative", zIndex: 1 }}
                  // onMouseDown={ e => e.stopPropagation() }
                  // onClick={ e => e.stopPropagation() }
                >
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

// 18976001686
// 18678678996
