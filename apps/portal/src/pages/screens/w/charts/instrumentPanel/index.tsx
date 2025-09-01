import { useRef, useEffect } from "react";
import * as echarts from "echarts/core";
import { GaugeChart } from "echarts/charts";
import "./style.scss";

echarts.use([GaugeChart]);

const initChart = (
  canvas: HTMLCanvasElement,
  value: number,
  unit: string,
  chartColor: string,
  min: number,
  max: number
) => {
  canvas.setAttribute("width", "550px");
  canvas.setAttribute("height", "260px");

  const chart = echarts.init(canvas);

  const option = {
    series: [
      {
        type: "gauge",
        startAngle: 180,
        endAngle: 0,
        min: min,
        max: max,
        splitNumber: 5,
        itemStyle: {
          color: chartColor,
          shadowColor: "rgba(0,138,255,0.45)",
          shadowBlur: 10,
          shadowOffsetX: 2,
          shadowOffsetY: 2,
        },
        progress: {
          show: true,
          roundCap: true,
          width: 12,
        },
        pointer: {
          icon: "path://M2090.36389,615.30999 L2090.36389,615.30999 C2091.48372,615.30999 2092.40383,616.194028 2092.44859,617.312956 L2096.90698,728.755929 C2097.05155,732.369577 2094.2393,735.416212 2090.62566,735.56078 C2090.53845,735.564269 2090.45117,735.566014 2090.36389,735.566014 L2090.36389,735.566014 C2086.74736,735.566014 2083.81557,732.63423 2083.81557,729.017692 C2083.81557,728.930412 2083.81732,728.84314 2083.82081,728.755929 L2088.2792,617.312956 C2088.32396,616.194028 2089.24407,615.30999 2090.36389,615.30999 Z",
          length: "55%",
          width: 10,
          offsetCenter: [0, "5%"],
        },
        axisLine: {
          roundCap: true,
          lineStyle: {
            width: 12,
          },
        },
        axisTick: {
          splitNumber: 2,
          lineStyle: {
            width: 1,
            color: "#FFCC23",
          },
        },
        splitLine: {
          length: 10,
          lineStyle: {
            width: 1,
            color: "#FFCC23",
          },
        },
        axisLabel: {
          distance: 16,
          color: "#FFCC23",
          fontSize: 12,
          fontWeight: "bolder",
        },
        title: {
          show: false,
        },
        detail: {
          backgroundColor: "#fff",
          borderColor: "#999",
          borderWidth: 2,
          width: "140%",
          lineHeight: 34,
          height: 34,
          borderRadius: 8,
          offsetCenter: ["-200%", "-70%"],
          valueAnimation: true,
          formatter: function (value: number) {
            return `{value|${value.toFixed(1)}}{unit|${unit}}`;
          },
          rich: {
            value: {
              fontSize: 36,
              fontWeight: "bolder",
              color: "#777",
            },
            unit: {
              fontSize: 16,
              color: "#999",
              padding: [0, 0, -20, 10],
            },
          },
        },
        data: [{ value }],
      },
    ],
  };

  chart.setOption(option);
  return chart;
};

export default function InstrumentPanel({
  value,
  label,
  unit,
  chartColor,
  min = 0,
  max = 100,
}: {
  value: number;
  label: string;
  unit: string;
  chartColor: string;
  min?: number;
  max?: number;
}) {
  const canvasRef = useRef(null);
  const chartRef = useRef<echarts.EChartsType | null>(null);

  useEffect(() => {
    if (canvasRef.current && !chartRef.current) {
      chartRef.current = initChart(
        canvasRef.current,
        value,
        unit,
        chartColor,
        min,
        max
      );
    }
  }, []);
  useEffect(() => {
    if (canvasRef.current && chartRef.current)
      chartRef.current.setOption({
        series: [
          {
            min,
            max,
            data: [{ value }],
          },
        ],
      });
  }, [value, unit, min, max]);

  return (
    <div className="instrument">
      <div className="label">
        <span>{label}</span>
      </div>
      <canvas ref={canvasRef}></canvas>
    </div>
  );
}
