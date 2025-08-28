<template>
  <div style="width: 100%">
    <AFlex gap="8">
      <ACard style="width: 260px" :bodyStyle="{height: '520px', overflowY: 'auto'}">
        <template #title>
            <ASelect v-model:value="selectProduct" :options="products" style="width: 160px" /><br />
        </template>
        <div v-for="device in devices" class="iv-attr-item" :class="device == selectDevice ? 'active' : ''"
             @click="() => selectDeviceHandle(device)">
          {{device.name}}
        </div>
      </ACard>
      <AFlex vertical style="flex-grow: 1">
        <div style="padding: 5px; background-color: #ffffff; border-radius: 5px">
          <a-segmented v-model:value="selectAttrId" block :options="attrsOption" @change="attrChange">
            <template #label="{ payload }">
              {{payload.name}}
            </template>
          </a-segmented>
        </div>
        <div style="margin-top: 8px">
          <ACard class="u-row" size="small">
            <template #title>
              <AFlex style="width: 100%; font-weight: unset; padding: 5px 0px;">
                <div style="">
                  <ARadioGroup v-model:value="selectCountType" button-style="solid" optionType="button">
                    <a-radio-button value="all">采集值</a-radio-button>
                    <a-radio-button value="count">采集量</a-radio-button>
                    <a-radio-button value="avg">平均值</a-radio-button>
                    <a-radio-button value="max">最大值</a-radio-button>
                    <a-radio-button value="min">最小值</a-radio-button>
                  </ARadioGroup>
                </div>
                <div style="flex-grow: 1; text-align: right; margin-right: 36px;">
                  <ARadioGroup v-model:value="selectTimeType" button-style="solid" optionType="button">
                    <a-radio-button value="week">近一周</a-radio-button>
                    <a-radio-button value="month">近一月</a-radio-button>
                    <a-radio-button value="current">当月</a-radio-button>
                    <a-radio-button value="prevMonth">上个月</a-radio-button>
                  </ARadioGroup>
                </div>
              </AFlex>
            </template>
            <div id="iv-echarts-line" style="height: 360px"></div>
          </ACard>
        </div>
      </AFlex>
    </AFlex>
  </div>
</template>
<!--通用数据报表-->
<script>
import * as echarts from 'echarts/core'
import {LineChart} from 'echarts/charts';
import {CanvasRenderer} from 'echarts/renderers';
import {UniversalTransition} from 'echarts/features';
import {
  DataZoomComponent,
  ToolboxComponent,
  DatasetComponent,
  GridComponent,
  LegendComponent,
  TitleComponent,
  TooltipComponent,
  VisualMapComponent
} from 'echarts/components'

import {computed, ref, watch} from "vue";
import CoreConsts from "@/components/CoreConsts";
import {GET, POST} from "@/utils/request";
import {msgError} from "@/utils/message";
import dayjs from "dayjs";
echarts.use([CanvasRenderer, TitleComponent, GridComponent, VisualMapComponent, LineChart
  , UniversalTransition, TooltipComponent, LegendComponent, DatasetComponent, ToolboxComponent, DataZoomComponent])

export default {
  name: "Report",
  setup() {
    let selectDevice = ref();
    let selectAttr = ref();
    let selectAttrId = ref(0);
    let selectProduct = ref();
    let attrs = ref([]);
    let products = ref([]);
    let devices = ref([]);
    let collectDataEcharts =ref();
    let selectTimeType = ref('month');
    let selectCountType = ref('all');

    watch(() => products.value, (newValue) => {
      if(newValue instanceof Array && newValue.length > 0) {
        selectProduct.value = newValue[0].value;
      }
    })

    watch(() => selectProduct.value, (productId) => {
      GET("/iot/device/listOfProducts", {productIds: productId}).then(({code, message, data}) => {
        if(code = CoreConsts.SuccessCode) {
          devices.value = data;
          if(devices.value.length > 0) {
            selectDevice.value = devices.value[0];
          }
        } else {
          msgError(message);
        }
      })
      GET("/iot/modelAttr/list", {productId}).then(({code, message, data}) => {
        if(code = CoreConsts.SuccessCode) {
          attrs.value = data;
          if(attrs.value.length > 0) {
            selectAttr.value = attrs.value[0];
            selectAttrId.value = attrs.value[0].id;
          }
        } else {
          msgError(message);
        }
      })
    })

    let attrsOption = computed(() => {
      return attrs.value.map(attr => {
        return {value: attr.id, payload: attr};
      })
    })

    let collectDataOptions = ref({
      title: {
        text: '',
        left: 'center',
        show: true
      },
      dataZoom: {
        type: 'slider',
        id: 'iv-echarts-line',
        show: true
      },
      visualMap: [
        {
          show: false,
          type: 'continuous',
          seriesIndex: 0,
          min: 0,
          max: 20
        }
      ],
      tooltip: {
        // trigger: 'axis',
        axisPointer: {
          // type: 'cross'
        },
        formatter: '',
        // formatter: function (params) {
        //   console.log(params)
        //   return '{b0}: {c0}'
        // }
      },
      toolbox: {
        feature: {
          saveAsImage: {show: true}
        }
      },
      grid: {
        top: '12%',
        left: '4%',
        right: '3%',
        bottom: '5%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: [],
      },
      yAxis: {
        type: 'value',
        name: '单位: -',
        nameLocation: 'end',
        nameTextStyle: {
          padding: [0, 0, 10, -40]
        }
      },
      series: [
        {
          name: '日期',
          type: 'line',
          data: [],
        }
      ]
    });

    watch([selectTimeType, selectAttrId, selectDevice, selectCountType], (newValue) => {
      if(selectTimeType.value && selectAttrId.value && selectDevice.value) {
        let timeRange = [], value = [`D:${selectDevice.value['uid']}:${selectAttr.value['field']}`];
        if(selectTimeType.value == 'week') {
          timeRange = ['now-6', 'now'];
        } else if(selectTimeType.value == 'month') {
          timeRange = ['now - 30', 'now'];
        } else if(selectTimeType.value == 'current') {
          let format = dayjs().startOf('month').format('YYYY-MM-DD HH:mm:ss');
          timeRange = [format, 'now'];
        } else {
          let lastMonth = dayjs().subtract(1, 'month');
          let startOf = lastMonth.startOf('month').format('YYYY-MM-DD HH:mm:ss');
          let endOf = lastMonth.endOf('month').format('YYYY-MM-DD HH:mm:ss');
          timeRange = [startOf, endOf];
        }
        let unit = selectAttr.value.unit || '-';
        collectDataOptions.value.title.text = `${selectDevice.value.name}的${selectAttr.value.name}值报表`;
        if(selectCountType.value == 'all') {
          collectDataOptions.value.tooltip.formatter = `{a0}<br />{b0}   &nbsp;&nbsp;&nbsp; {c0} ${unit}`;
          collectDataOptions.value.yAxis.name = `单位: ${unit}`
          POST('/iot/common/value/data', {searchType: 'list', timeType: 'day', timeRange, value})
              .then(({code, message, data}) => {
                if(code == CoreConsts.SuccessCode) {
                  if(data instanceof Array) {
                    let datum = data[0];
                    if(datum) {
                      let xAxis = datum.values.map(item => item.collectTime);
                      let yAxis = datum.values.map(item => item.value);
                      collectDataOptions.value.xAxis.data = xAxis;
                      collectDataOptions.value.series[0].data = yAxis;
                    } else {
                      collectDataOptions.value.xAxis.data = [''];
                      collectDataOptions.value.series[0].data = [0];
                    }
                    collectDataEcharts.value.setOption(collectDataOptions.value);
                  }
                } else {
                  this.$msg.error(message)
                }
              })
        } else {
          if(selectCountType.value == 'count') {
            collectDataOptions.value.yAxis.name = `单位: 条`
            collectDataOptions.value.tooltip.formatter = `{a0}<br />{b0}   &nbsp;&nbsp;&nbsp; {c0}条`;
          } else {
            collectDataOptions.value.yAxis.name = `单位: ${unit}`
            collectDataOptions.value.tooltip.formatter = `{a0}<br />{b0}   &nbsp;&nbsp;&nbsp; {c0} ${unit}`;
          }
          POST('/iot/common/count/data', {calcType: selectCountType.value, timeType: 'day', timeRange, value})
              .then(({code, message, data}) => {
                if(code == CoreConsts.SuccessCode) {
                  if(data instanceof Array) {
                    let datum = data[0];
                    if(datum) {
                      let xAxis = datum.data.map(item => item.category);
                      let yAxis = datum.data.map(item => item.value);
                      collectDataOptions.value.xAxis.data = xAxis;
                      collectDataOptions.value.series[0].data = yAxis;
                    } else {
                      collectDataOptions.value.xAxis.data = [''];
                      collectDataOptions.value.series[0].data = [0];
                    }
                    collectDataEcharts.value.setOption(collectDataOptions.value);
                  }
                } else {
                  this.$msg.error(message)
                }
              })
        }
      }
    })

    return {selectProduct, products, devices, attrs, selectAttr, selectAttrId, attrsOption, selectDevice
      , collectDataOptions, selectTimeType, collectDataEcharts, selectCountType}
  },
  mounted() {
    this.$http.get('/iot/product/list', {params: {deviceType: 'Child'}}).then(({code, message, data}) => {
      if(code == CoreConsts.SuccessCode) {
        this.products = data;
      } else {
        this.$msg.warn(message);
      }
    })

    this.collectDataEcharts = echarts.init(document.getElementById("iv-echarts-line"));
    this.collectDataEcharts.setOption(this.collectDataOptions);

  },
  methods: {
    attrChange(value, e) {
      this.attrs.forEach(item => {
        if(item.id == value) {
          this.selectAttr = item;
        }
      })
    },
    selectDeviceHandle(device) {
      this.selectDevice = device;
    }
  }
}
</script>

<style scoped>
.iv-attr-item {
  cursor: pointer;
  padding: 8px 0px;
  margin: 2px 0px;
  border-radius: 5px;
  text-align: center;
}
.iv-attr-item:hover {
  background-color: #f9f9f9;
}
.iv-attr-item.active {
  background-color: rgba(25, 176, 254, 0.08);
}
</style>