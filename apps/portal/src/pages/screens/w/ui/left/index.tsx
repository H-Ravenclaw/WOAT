import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import dayjs from "dayjs";
import { iotService, DeviceAttr, RecordEntry, RequestRecordsParams } from "@shared/services/iot";
import SVGDeviceStatus from "./svg/deviceStatus";
import SVGLinker from "./svg/linker";
import TemperatureChart from "../../charts/temperatureChart";
import "./style.scss";

interface LeftProps {
  productName?: string;
  deviceName?: string;
  deviceUid?: string;
  status?: string;
  keyPoint?: string;
  showRecords: () => void;
  realtimeMap: Record<string, DeviceAttr>;
  historicalRecords?: RecordEntry[];
}

const requestSingleCurveData = async (
  deviceUid: string,
  keyPoint: string
): Promise<Array<RecordEntry>> => {
  try {
    const startTime = dayjs().startOf("day").valueOf();
    const endTime = dayjs().endOf("day").valueOf();

    if (deviceUid && keyPoint) {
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
      return recordsInfo.records;
    }
    return [];
  } catch (error) {
    console.error("Failed to fetch devices:", error);
    throw error;
  }
};

export default function Left({
  productName,
  deviceName,
  deviceUid,
  status,
  keyPoint,
  showRecords,
  realtimeMap,
  historicalRecords = [],
}: LeftProps) {
  const [records, setRecords] = useState<Array<RecordEntry>>(historicalRecords);
  const boxRef = useRef<HTMLDivElement>(null);
  const Interval = 10 * 60 * 1000;

  useEffect(() => {
    if (!boxRef.current) return;
    boxRef.current.style.setProperty("height", window.innerHeight - 81 + "px");
    const lights = boxRef.current.querySelectorAll(".breathingLight");
    if (status === "online") {
      gsap.timeline().to(lights, {
        boxShadow: "0px 0px 2px 12px #6af2b5b6",
        duration: 1,
        yoyo: true,
        repeat: -1,
      });
    } else {
      gsap.timeline().to(lights, {
        boxShadow: "0px 0px 2px 12pxrgba(217, 223, 162, 0.71)",
        duration: 1,
        yoyo: true,
        repeat: -1,
      });
    }
  }, [status]);

  useEffect(() => {
    setRecords(historicalRecords);
  }, [historicalRecords]);

  useEffect(() => {
    const timer = setInterval(async () => {
      if (!(deviceUid && keyPoint)) return;
      const records = await requestSingleCurveData(deviceUid, keyPoint);
      setRecords(records);
    }, Interval);

    return () => {
      clearInterval(timer);
    };
  }, [deviceUid, keyPoint]);

  return (
    <>
      <div className="left-ui">
        <div className="box" ref={boxRef}>
          <div className="boxPanel">
            <div
              className={
                status === "online"
                  ? "deviceStatus online"
                  : "deviceStatus offline"
              }
            >
              <div className="lights">
                <span className="breathingLight"></span>
                <span className="breathingLight"></span>
                <span className="breathingLight"></span>
              </div>
              <div className="statusText">
                <span>{status === "online" ? "设备在线" : "设备离线"}</span>
              </div>
            </div>
            <div className="deviceInfo">
              {deviceName && (
                <div className="deviceInfoContent">
                  <div className="deviceName">{deviceName}</div>
                  <div className="productName">{productName}</div>
                </div>
              )}
              <button onClick={showRecords}>历史数据</button>
            </div>
            <div className="deviceInfoContainer">
              <SVGDeviceStatus />
            </div>
            <SVGLinker />
            <div className="lineChart">
              <TemperatureChart records={records} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
