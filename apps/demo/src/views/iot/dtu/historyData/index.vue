<script setup name="HistoryData">
import { reactive, ref, onMounted, watch } from "vue";
import dayjs from 'dayjs'; // 引入dayjs处理日期
import { useRoute } from "vue-router";
import {GET} from "@/utils/request";
import { OrderStatus } from "@/utils/StatusConsts";

const route = useRoute();
const searchRef = ref(null); // 添加搜索引用
const deviceInfo = reactive({
  deviceName: "",
  productName: ""
});

// 设置默认时间范围：一个月前到现在
const currentTime = dayjs();
const oneMonthAgo = currentTime.subtract(1, 'month');

const timeRange = ref([oneMonthAgo, currentTime]);

let searchModel = ref({
  startTimestamp: oneMonthAgo.format('YYYY-MM-DD HH:mm:ss'), // 格式化后的开始时间
  endTimestamp: currentTime.format('YYYY-MM-DD HH:mm:ss'), // 格式化后的结束时间
  uid: "", // 设备ID
  current: 1, // 页码
  size: 10, // 每页数量
  order: "desc", // 默认倒序排列
  keyPoint: ""
});

const columns = ref([]);
const dataSource = ref([]);

onMounted(() => {
  const { uid, name, productName } = getRouteQuery();
  deviceInfo.deviceName = name;
  deviceInfo.productName = productName;
  init(uid);
});

// 监听路由变化
watch(() => route.query, (newQuery) => {
  if (newQuery && newQuery.uid) {
    const { uid, name, productName } = newQuery;
    localStorage.setItem("/iot/dtu/historyData", JSON.stringify({ uid, name, productName }))
    deviceInfo.deviceName = name;
    deviceInfo.productName = productName;
    init(uid);
  }
}, { immediate: true });

function getRouteQuery () {
  if (Object.keys(route.query).length > 0) {
    const { uid, name, productName } = route.query;
    localStorage.setItem(route.path, JSON.stringify({ uid, name, productName }))
    return route.query;
  } else return JSON.parse(localStorage.getItem(route.path));
};

async function init (uid) {
  const res = await GET("/iot/modelApi/getSize", {uid: uid});
  if(res.code == 200) {
    searchModel.value["keyPoint"] = res.data;
    searchModel.value["uid"] = uid;
    if(searchRef.value) searchRef.value.trigger();
  }
}

function callback (data) {
  try {
    const records = data.data.records;
    const { record } = records[0];
    const head = [], source = [];
    for (let item in record) {
      head.push({ field: item, title: record[item].fieldName + "(" + record[item].unit + ")", unit: record[item].unit, width: 120 });
    }
    head.unshift({ field: "collectTime", title: "采集时间", type: 'date', width: 180, format: 'YYYY-MM-DD HH:mm:ss' });
    records.forEach((item, index) => {
      source[index] = {};
      for (let column of head) {
        if (column.field === "collectTime") {
          Object.assign(source[index], { [column["field"]]: item[column.field] });
        } else {
          Object.assign(source[index], { [column["field"]]: item["record"][column.field].value });
        }
      }
    });

    columns.value = head;
    dataSource.value = source;
    console.log("dataSource", dataSource)
  } catch (error) {
    console.warn(error);
    // console.error(error);
  }
};

function reset () {
  // 重置时间范围
  const currentTime = dayjs();
  const oneMonthAgo = currentTime.subtract(1, 'month');
  timeRange.value = [oneMonthAgo, currentTime];

  // 重置排序方式
  searchModel.value.order = "desc";

  // 重置开始和结束时间
  searchModel.value.startTimestamp = oneMonthAgo.format('YYYY-MM-DD HH:mm:ss');
  searchModel.value.endTimestamp = currentTime.format('YYYY-MM-DD HH:mm:ss');

  // 触发查询
  if (searchRef.value) searchRef.value.trigger();
}

// 日期时间范围变化处理函数
const onTimeRangeChange = (dates, dateStrings) => {
  if (dates) {
    searchModel.value.startTimestamp = dateStrings[0];
    searchModel.value.endTimestamp = dateStrings[1];
  } else {
    searchModel.value.startTimestamp = null;
    searchModel.value.endTimestamp = null;
  }
};

</script>
<style scoped> </style>
<template>
  <UView name="历史数据" prevent>
    <!-- <URow> -->
      <div class="deviceInfo">
        <div><span>设备名称：</span><span>{{ deviceInfo.deviceName }}</span></div>
        <div><span>所属产品：</span><span>{{ deviceInfo.productName }}</span></div>
      </div>
    <!-- </URow> -->
    <UViewSearch v-model="searchModel">
      <!-- <URow col="search"> -->
        <a-form-item label="时间范围">
          <a-range-picker
            v-model:value="timeRange"
            show-time
            format="YYYY-MM-DD HH:mm:ss"
            :placeholder="['开始时间', '结束时间']"
            :allowClear="false"
            @change="onTimeRangeChange"
            style="width: 380px"
          />
        </a-form-item>
        <USelectItem field="order" label="排序方式" :options="OrderStatus" />
        <UButton func="query" url="/iot/collectData/pageList" ref="searchRef" :callback="callback">查询</UButton>
        <UButton func="reset" @click="reset">重置</UButton>
        <UButton func="export" url="/iot/collectData/export" :config="{ fileName: deviceInfo.deviceName }" class="export">导出</UButton>
      <!-- </URow> -->
    </UViewSearch>
    <UViewTable :columns="columns" :scroll="{x: 1000}" :dataSource="dataSource">
    </UViewTable>
  </UView>
</template>

<style scoped>
.deviceInfo {
  width: 100%;
  border-radius: 8px;
  background-color: #ffffff;
  padding: 1rem;
  margin-bottom: 1rem;
  display: flex;

  div:nth-child(2) {
    margin-left: 4rem;
  }

  span:nth-child(2) {
    font-size: 1rem;
    font-weight: 600;
    color: #ebbf07;
    text-shadow: 0 0 #ffd800;
  }
}

.iv-view-search {
  position: relative;
}
.export {
  width: 5.6rem;
  color:seagreen;
  border-color: seagreen;
  position: absolute;
  right: 2rem;
}
</style>