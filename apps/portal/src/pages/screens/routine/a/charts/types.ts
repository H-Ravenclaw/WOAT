interface RecordItem {
  address: string;
  fieldName: string;
  value: string;
}
interface RecordEntry {
  collectTime: string;
  record: Array<RecordItem>;
}
interface ChartData {
  labels: Array<string>;
  temperatureData: Array<string>;
  humidityData: Array<string>;
}

interface GetChartData {
  (a: Array<RecordEntry>): Promise<ChartData>;
}

export type { RecordEntry, ChartData, GetChartData };
