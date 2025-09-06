import { FC } from "react";
import { DatePicker, Space } from "antd";
import dayjs from "dayjs";
import { iotService as iotScreenService } from "@shared/services/iot";
import "./style.scss";

const { RangePicker } = DatePicker;

interface PickerProps {
  startTime: string;
  endTime: string;
  setStartTime: (time: string) => void;
  setEndTime: (time: string) => void;
  query: () => void;
  uid?: string;
  current: number;
  size: number;
  order: string;
  keyPoint?: string;
}

const Filter: FC<PickerProps> = ({
  startTime,
  endTime,
  setStartTime,
  setEndTime,
  query,
  uid,
  current,
  size,
  order,
  keyPoint,
}) => {
  const onOk = (values: [dayjs.Dayjs | null, dayjs.Dayjs | null]) => {
    if (values[0] && values[1]) {
      setStartTime(values[0].valueOf().toString());
      setEndTime(values[1].valueOf().toString());
    }
  };

  const download = async () => {
    if (!uid || !keyPoint) return;
    
    try {
      const params = {
        startTimestamp: startTime,
        endTimestamp: endTime,
        uid,
        order,
        keyPoint,
      };
      
      const blob = await iotScreenService.exportCollectData(params);
      downloadFile(blob, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "A04900.xlsx");
    } catch (error) {
      console.error("Export failed:", error);
    }
  };

  function downloadFile(bin: BlobPart, fileType: string, fileName: string) {
    const blob = new Blob([bin], { type: fileType });

    const downloadElement = document.createElement("a");
    const href = window.URL.createObjectURL(blob);
    downloadElement.href = href;
    downloadElement.download = fileName;

    document.body.appendChild(downloadElement);
    downloadElement.click();
    document.body.removeChild(downloadElement);
    window.URL.revokeObjectURL(href);
  }

  return (
    <div className="filter">
      <Space direction="vertical" size={12}>
        <RangePicker
          showTime
          size={"large"}
          id={{
            start: "startInput",
            end: "endInput",
          }}
          value={[dayjs(startTime), dayjs(endTime)]}
          onOk={onOk}
          onFocus={(_, info) => {
            // console.log('Focus:', info.range);
          }}
          onBlur={(_, info) => {
            // console.log('Blur:', info.range);
          }}
          allowClear={false}
        />
      </Space>
      <button onClick={query}>查询</button>
      <button onClick={download}>导出查询数据</button>
    </div>
  );
};

export default Filter;
