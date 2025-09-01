import { useState, useEffect } from "react";
import Filter from "./filter";
import SVGClose from "./svg/close";
import dayjs from "dayjs";
import { httpClient } from "@shared/core/http";
import "./style.scss";

interface RecordsProps {
  deviceUid?: string;
  deviceName?: string;
  keyPoint?: string;
  close: () => void;
}
interface RecordItem {
  address: string;
  fieldName: string;
  value: string;
}
interface RecordEntry {
  collectTime: string;
  record: Array<RecordItem>;
}
interface RecordsResponse {
  records: Array<RecordEntry>;
  current: number;
  size: number;
  total: number;
  pages: number;
}
interface RequestRecordsParams {
  startTimestamp: string;
  endTimestamp: string;
  uid: string;
  current: number;
  size: number;
  order: string;
  keyPoint: string;
}

const getRecordsInfo = (
  params: RequestRecordsParams
): Promise<RecordsResponse> =>
  new Promise((resolve, reject) => {
    httpClient
      .get<RecordsResponse>("/iot/collectData/pageList", { params })
      .then((res) => {
        if (res) {
          resolve(res);
        } else {
          reject(new Error("No device data found"));
        }
      })
      .catch(reject);
  });

// 渲染表头
const TableHeader = ({ records }: { records: Array<RecordEntry> }) => {
  if (!records || records.length === 0) return null;

  // 使用第一条记录的字段作为表头
  const firstRecord = records[0];
  return (
    <>
      <th>采集时间</th>
      {firstRecord.record.map((item) => (
        <th key={item.fieldName}>{item.fieldName}</th>
      ))}
    </>
  );
};

// 渲染表格行
const TableRow = ({ record }: { record: RecordEntry }) => {
  return (
    <tr>
      <td>{record.collectTime}</td>
      {record.record.map((item) => (
        <td key={item.fieldName}>{item.value}</td>
      ))}
    </tr>
  );
};

export default function Records({
  deviceUid,
  deviceName,
  keyPoint,
  close,
}: RecordsProps) {
  const startTs = dayjs().subtract(30, "day").valueOf();
  const endTs = dayjs().valueOf();

  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<Array<RecordEntry>>([]);
  const [current, setCurrent] = useState(1);
  const [size, setSize] = useState(0);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(0);
  const [startTime, setStartTime] = useState<string>(String(startTs));
  const [endTime, setEndTime] = useState<string>(String(endTs));

  useEffect(() => {
    fetchRecords(current);
  }, [deviceUid]);

  /* fetch records */
  const fetchRecords = async (current: number) => {
    try {
      setLoading(true);

      if (deviceUid && keyPoint) {
        const params = {
          startTimestamp: startTime,
          endTimestamp: endTime,
          uid: deviceUid,
          current,
          size: size || 20,
          order: "desc",
          keyPoint,
        };
        const recordsInfo = await getRecordsInfo(params);
        // 避免一次性渲染/保存过多数据导致卡顿，只保留前 N 条
        const MAX_ROWS = 200;
        setRecords((recordsInfo.records || []).slice(0, MAX_ROWS));
        setCurrent(recordsInfo.current || 1);
        setSize(recordsInfo.size || 50);
        setTotal(recordsInfo.total);
        setPages(recordsInfo.pages);
      }
    } catch (error) {
      console.error("Failed to fetch devices:", error);
    } finally {
      setLoading(false);
    }
  };
  const closeRecords = () => {
    close();
  };

  if (loading) {
    // return <div>加载中...</div>;
  }
  function changePage(event: React.ChangeEvent<HTMLInputElement>) {
    setCurrent(Number(event.target.value));
  }
  function jumpto() {
    fetchRecords(current);
  }
  function toFirst() {
    fetchRecords(1);
  }
  function previous() {
    if (current == 1) return;
    fetchRecords(current - 1);
  }
  function next() {
    if (current == pages) return;
    fetchRecords(current + 1);
  }
  function toLast() {
    fetchRecords(pages);
  }

  return (
    <div className="recordsPage">
      <div className="recordsContent">
        <div className="head">
          <div className="currentInfo">
            <span>历史数据</span>
            <span>{deviceName}</span>
          </div>
          <button className="close" onClick={closeRecords}>
            <SVGClose />
          </button>
        </div>
        <div className="filterContainer">
          <Filter
            startTime={startTime}
            endTime={endTime}
            query={() => {
              fetchRecords(current);
            }}
            setStartTime={setStartTime}
            setEndTime={setEndTime}
            uid={deviceUid}
            current={current || 1}
            size={size || 20}
            order={"desc"}
            keyPoint={keyPoint}
          />
        </div>
        <div className="table">
          <table>
            <thead>
              <tr>
                <TableHeader records={records} />
              </tr>
            </thead>
            <tbody>
              {records.slice(0, 200).map((record, index) => (
                <TableRow key={index} record={record} />
              ))}
            </tbody>
          </table>
        </div>
        <div className="pagination">
          <div className="operate">
            <button className="toFirst" onClick={toFirst}>
              <svg
                viewBox="0 0 1024 1024"
                version="1.1"
                xmlns="http://www.w3.org/2000/svg"
                width="200"
                height="200"
              >
                <path
                  fill="#448ade"
                  d="M358.229333 401.664c-84.138667 49.493333-84.138667 171.178667 0 220.672l344.874667 202.88c85.333333 50.176 192.896-11.349333 192.896-110.336v-405.76c0-98.986667-107.562667-160.512-192.896-110.336L358.229333 401.664z"
                ></path>
                <path
                  fill="#ffcc23"
                  d="M170.666667 170.666667a42.666667 42.666667 0 0 0-42.666667 42.666666v597.333334a42.666667 42.666667 0 1 0 85.333333 0V213.333333a42.666667 42.666667 0 0 0-42.666666-42.666666z"
                ></path>
              </svg>
            </button>
            <button className="previous" onClick={previous}>
              <svg
                viewBox="0 0 1024 1024"
                version="1.1"
                xmlns="http://www.w3.org/2000/svg"
                width="200"
                height="200"
              >
                <path
                  fill="#448ade"
                  d="M832 168.281708C832 139.429599 795.917107 116.844012 769.96391 133.881117 592.197735 250.790906 389.380829 360.017406 211.680862 476.927195 185.661456 494.029576 185.33042 528.691272 211.349827 545.793654 389.116001 662.703443 590.741178 772.336915 768.573562 889.246701 781.616365 897.863168 794.394342 897.536787 804.722656 892.184134 819.685472 887.35369 832 874.167885 832 852.365613L832 168.281708Z"
                ></path>
              </svg>
            </button>
            <div className="current">
              第 <input value={current} onChange={changePage} /> 页
              <button onClick={jumpto}>确定</button>
            </div>
            <button className="next" onClick={next}>
              <svg
                viewBox="0 0 1024 1024"
                version="1.1"
                xmlns="http://www.w3.org/2000/svg"
                width="200"
                height="200"
              >
                <path
                  fill="#448ade"
                  d="M192 168.281708C192 139.429599 228.082893 116.844012 254.03609 133.881117 431.802265 250.790906 634.619171 360.017406 812.319138 476.927195 838.338544 494.029576 838.66958 528.691272 812.650173 545.793654 634.883999 662.703443 433.258822 772.336915 255.426438 889.246701 242.383635 897.863168 229.605658 897.536787 219.277344 892.184134 204.314528 887.35369 192 874.167885 192 852.365613L192 168.281708Z"
                ></path>
              </svg>
            </button>
            <button className="toLast" onClick={toLast}>
              <svg
                viewBox="0 0 1024 1024"
                version="1.1"
                xmlns="http://www.w3.org/2000/svg"
                width="200"
                height="200"
              >
                <path
                  fill="#448ade"
                  d="M665.770667 401.664c84.138667 49.493333 84.138667 171.178667 0 220.672L320.896 825.173333C235.562667 875.392 128 813.866667 128 714.88v-405.76c0-98.986667 107.562667-160.512 192.896-110.336l344.874667 202.88z"
                ></path>
                <path
                  fill="#ffcc23"
                  d="M853.333333 170.666667a42.666667 42.666667 0 0 1 42.666667 42.666666v597.333334a42.666667 42.666667 0 1 1-85.333333 0V213.333333a42.666667 42.666667 0 0 1 42.666666-42.666666z"
                ></path>
              </svg>
            </button>
          </div>
          <div className="total">
            <span>每页: {size}</span>
            <span> | </span>
            <span>
              总页数: {pages}{" "}
              {records.length > 200 ? `| 已截断显示前200条` : ""}
            </span>
            <span> | </span>
            <span>总数: {total}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
