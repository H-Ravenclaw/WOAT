import { useEffect, useState } from "react";
import { LineChart } from "@shared/charts";
import ChartFrame from "../svg/chartFrame";
import Partition from "../../charts/svg/partition";
import "./style.scss";

import { RecordEntry, ChartData, GetChartData } from "../types";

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

  // 转换数据格式为统一图表系统格式
  const chartData = temperatureRecords ? [
    {
      name: "温度",
      data: temperatureRecords.labels.map((label, index) => ({
        name: label,
        value: Number(temperatureRecords.temperatureData[index])
      }))
    },
    {
      name: "湿度", 
      data: temperatureRecords.labels.map((label, index) => ({
        name: label,
        value: Number(temperatureRecords.humidityData[index])
      }))
    }
  ] : [];

  // 自定义主题配置
  const customTheme = {
    primaryColor: "#3287ff",
    secondaryColor: "#58D9F9", 
    backgroundColor: "transparent",
    textColor: "#9ecbff",
    gridColor: "#2a4f7a",
    axisColor: "#3a6fb1",
    tooltipBg: "rgba(0, 0, 0, 0.8)"
  };

  return (
    <div className="temperatureChart">
      <div className="temperatureCurveTitle">温湿度趋势</div>
      <div className="container">
        <ChartFrame />
        <div className="chartContainer">
          <LineChart
            data={chartData}
            theme={customTheme}
            config={{
              smooth: true,
              showSymbol: false,
              grid: { left: 32, right: 20, top: 24, bottom: 28 },
              tooltip: { trigger: "axis" },
              legend: { 
                data: ["温度", "湿度"], 
                textStyle: { color: "#9ecbff" } 
              }
            }}
            style={{ width: "100%", height: 220 }}
          />
        </div>
        <Partition />
      </div>
    </div>
  );
}
