import { useEffect, useRef, useState } from "react";
import * as echarts from "echarts/core";
import { LineChart } from "echarts/charts";
import { GridComponent, TooltipComponent, LegendComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import ChartFrame from "../svg/chartFrame";
import Partition from "../../charts/svg/partition";
import "./style.scss";

import { RecordEntry, ChartData, GetChartData } from "../types";

echarts.use([LineChart, GridComponent, TooltipComponent, LegendComponent, CanvasRenderer]);

const getTemperature: GetChartData = async (records: Array<RecordEntry>) => {
  const labels: Array<string> = [];
  const temperatureData: Array<string> = [];
  const humidityData: Array<string> = [];
  records.forEach((item) => {
    const time = item.collectTime.split(" ")[1];
    labels.unshift(time);
    temperatureData.unshift(item.record[0].value);
    humidityData.unshift(item.record[1].value);
  });
  return { labels, temperatureData, humidityData };
};

export default function TemperatureChart({
  records,
}: {
  records: Array<RecordEntry>;
}) {
  const [temperatureRecords, setTemperatureRecords] = useState<ChartData>();
  const chartRef = useRef<HTMLDivElement | null>(null);
  const echartsRef = useRef<echarts.EChartsType | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const result = await getTemperature(records);
      if (!cancelled) setTemperatureRecords(result);
    })();
    return () => {
      cancelled = true;
    };
  }, [records]);

  useEffect(() => {
    if (!chartRef.current) return;
    if (!echartsRef.current) {
      echartsRef.current = echarts.init(chartRef.current);
    }
    if (!temperatureRecords) return;
    const option = {
      grid: { left: 32, right: 20, top: 24, bottom: 28 },
      tooltip: { trigger: "axis" },
      legend: { data: ["温度", "湿度"], textStyle: { color: "#9ecbff" } },
      xAxis: {
        type: "category",
        boundaryGap: false,
        data: temperatureRecords.labels,
        axisLabel: { color: "#9ecbff" },
        axisLine: { lineStyle: { color: "#3a6fb1" } },
      },
      yAxis: {
        type: "value",
        axisLabel: { color: "#9ecbff" },
        splitLine: { lineStyle: { color: "#2a4f7a" } },
      },
      series: [
        {
          name: "温度",
          type: "line",
          smooth: true,
          showSymbol: false,
          data: temperatureRecords.temperatureData,
          lineStyle: { color: "#3287ff" },
        },
        {
          name: "湿度",
          type: "line",
          smooth: true,
          showSymbol: false,
          data: temperatureRecords.humidityData,
          lineStyle: { color: "#58D9F9" },
        },
      ],
    } as any;
    echartsRef.current.setOption(option);

    const onResize = () => echartsRef.current?.resize();
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
    };
  }, [temperatureRecords]);

  return (
    <div className="temperatureChart">
      <div className="temperatureCurveTitle">温湿度趋势</div>
      <div className="container">
        <ChartFrame />
        <div className="chartContainer">
          <div ref={chartRef} style={{ width: "100%", height: 220 }} />
        </div>
        <Partition />
      </div>
    </div>
  );
}
