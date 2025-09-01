import { useEffect, useRef, useState, Fragment } from "react";
import SVGTemperature from "./svg/realtimeItem";
import SVGLinker from "./svg/linker";
import InstrumentPanel from "../../charts/instrumentPanel";
import { Pressure, winddirection, windspeed, rainfall } from "./svg/factor";
import "./style.scss";

import { RightProps } from "./types";
import { DeviceAttr } from "../types";
const icons = [
  Pressure,
  Pressure,
  Pressure,
  winddirection,
  windspeed,
  rainfall,
];

export default function Right({
  realtimeMap,
}: RightProps & { realtimeMap: Record<string, DeviceAttr> }) {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!boxRef.current) return;
    boxRef.current.style.setProperty("height", window.innerHeight - 81 + "px");
  }, []);

  return (
    <>
      <div className="right-ui">
        <div className="box" ref={boxRef}>
          <div className="boxPanel">
            {/* <h2><i className="fa-solid fa-microchip"></i><span>LOGIN</span><i className="fa-solid fa-right-to-bracket"></i></h2>
          <button>登陆</button> */}
            <div className="temperaturePanel">
              <div className="instrumentPanel">
                {realtimeMap.ys1 ? (
                  <InstrumentPanel
                    value={Number(realtimeMap.ys1.value)}
                    label={"环境温度"}
                    unit={realtimeMap.ys1.unit}
                    chartColor={"#3287ff"}
                    min={-40}
                    max={125}
                  />
                ) : null}
                {realtimeMap.ys2 ? (
                  <InstrumentPanel
                    value={Number(realtimeMap.ys2.value)}
                    label={"空气湿度"}
                    unit={realtimeMap.ys2.unit}
                    chartColor={"#58D9F9"}
                  />
                ) : null}
              </div>
            </div>
            <SVGLinker />
            <div className="realtimePanel">
              {Object.values(realtimeMap).map(
                (item: DeviceAttr, index: number) => {
                  const Icon = icons[index];
                  if (item.name === "温度" || item.name === "湿度") return null;
                  else if (item.name === "风向") {
                    return (
                      <Fragment key={item.field}>
                        <SVGTemperature
                          name={item.name}
                          unit={item.unit}
                          value={Number(item.value).toFixed(0)}
                          Icon={Icon}
                        />
                      </Fragment>
                    );
                  } else {
                    return (
                      <Fragment key={item.field}>
                        <SVGTemperature
                          name={item.name}
                          unit={item.unit}
                          value={Number(item.value).toFixed(1)}
                          Icon={Icon}
                        />
                      </Fragment>
                    );
                  }
                }
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
