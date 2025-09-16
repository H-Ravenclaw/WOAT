import { GaugeChart } from "@shared/charts";
import "./style.scss";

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
  // 自定义主题配置
  const customTheme = {
    primaryColor: chartColor,
    secondaryColor: "#FFCC23",
    backgroundColor: "transparent",
    textColor: "#FFCC23",
    gridColor: "#2a4f7a",
    axisColor: "#3a6fb1",
    tooltipBg: "rgba(0, 0, 0, 0.8)"
  };

  return (
    <div className="instrument">
      <div className="label">
        <span>{label}</span>
      </div>
      <GaugeChart
        value={value}
        unit={unit}
        theme={customTheme}
        config={{
          min,
          max,
          splitNumber: 5,
          startAngle: 180,
          endAngle: 0
        }}
        style={{ width: 550, height: 260 }}
      />
    </div>
  );
}
