import "./style.scss";
import { ComponentType } from "react";

export default function SVGTemperature({
  name,
  unit,
  value,
  Icon,
}: {
  name: string;
  unit: string;
  value: string;
  Icon?: ComponentType;
}) {
  return (
    <>
      <div className="realtimeItem">
        <div className="item">
          <div className="content">
            <div className="text">
              <span className="value">{value}</span>
              <span className="unit">{unit}</span>
            </div>

            <svg
              className="valueFrameSVG"
              width="184"
              height="48"
              viewBox="0 0 184 48"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient
                  id="paint0_linear_501_108"
                  x1="92"
                  y1="4.08718e-07"
                  x2="92"
                  y2="48"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#06398C" stopOpacity="0" />
                  <stop offset="0.2" stopColor="#06398C" stopOpacity="0.3" />
                  <stop offset="0.5" stopColor="#06398C" stopOpacity="0.5" />
                  <stop offset="0.8" stopColor="#06398C" stopOpacity="0.3" />
                  <stop offset="1" stopColor="#06398C" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M11.5 1H1V47H11.5" stroke="#6ED8FF" />
              <path d="M172.5 1H183V47H172.5" stroke="#6ED8FF" />
              <path className="bg" d="M2 3H182V45H2V3Z" />
            </svg>
          </div>
          <div className="label">
            <span>{name}</span>
          </div>
          <div className="icon">
            <svg
              width="55"
              height="54"
              viewBox="0 0 55 54"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect
                x="3.53107"
                y="3.43304"
                width="47"
                height="47"
                stroke="#6ED8FF"
              />
              <path
                d="M3.03107 2.93304L9.78974 2.90729L3.03108 9.93303L3.03107 2.93304Z"
                fill="#16CDFF"
              />
              <path
                d="M51.1423 50.933L44.3837 50.9588L51.1423 43.9331L51.1423 50.933Z"
                fill="#16CDFF"
              />
            </svg>
            {Icon ? <Icon /> : null}
          </div>
        </div>
      </div>
    </>
  );
}
