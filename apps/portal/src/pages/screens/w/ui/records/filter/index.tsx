import { FC } from "react";
import { DatePicker, Space } from "antd";
import dayjs from "dayjs";
import { httpClient } from "@shared/core/http";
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
    const params = {
      startTimestamp: startTime,
      endTimestamp: endTime,
      uid,
      current,
      size,
      order,
      keyPoint,
    };
    const res = await httpClient.get("/iot/collectData/export", {
      params,
      // Tell axios to treat it as a binary response
      responseType: "blob" as any,
    } as any);
    downloadFile(res.data, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "A04900.xlsx");
  };
  function downloadFile(bin: BlobPart, fileType: string, fileName: string) {
    const blob = new Blob([bin], { type: fileType });

    const downloadElement = document.createElement("a");
    const href = window.URL.createObjectURL(blob); //创建下载的链接
    downloadElement.href = href;
    downloadElement.download = fileName; //下载后文件名

    document.body.appendChild(downloadElement);
    downloadElement.click(); //点击下载
    document.body.removeChild(downloadElement); //下载完成移除元素
    window.URL.revokeObjectURL(href); //释放掉blob对象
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
