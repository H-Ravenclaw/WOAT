<script setup name="TaskJob">
import { reactive, ref } from "vue";
import { BooleanStatus, OrderStatus } from '@/utils/StatusConsts'
import { GET, POST } from "@/utils/request"; // 补充POST方法
import { message } from "ant-design-vue"; // 用于消息提示
import { EmailValidator } from "@/utils/Validator"; // 导入EmailValidator
import { msgError } from "@/utils/message";

const resetButtonRef = ref(null);
const cancelAddButtonRef = ref(null);

let rules = reactive({
  name: { required: true, message: '请填写任务名' },
  cron: { required: true, message: 'cron必填' },
  method: { required: true, message: '请选择执行方法' },
  productId: { required: true, message: '请选择所属产品' },
  devices: { required: true, message: '请选择设备' },
  order: { required: true, message: '请选择排序方式' },
  recipient: { required: true, message: '请填写邮箱地址', validator: EmailValidator },
  subject: { required: true, message: '请填写邮件主题' }
})
let columns = ref([
  { field: 'name', title: '任务名称', width: 200 },
  { field: 'cron', title: 'cron', width: 200 },
  { field: 'method', title: '执行方法', width: 280 },
  // { field: 'startTime', title: '开始时间', width: 150, type: 'date', ellipsis: true },
  // { field: 'nextFireTime', title: '下次时间', width: 150, type: 'date', },
  { field: 'remark', title: '说明', width: 280, ellipsis: true },
  { field: 'status', title: '状态', width: 100, fixed: 'right' },
  { field: 'action', type: 'action', title: '操作', width: 280, fixed: 'right' }
])
const devicesOption = ref([])
const editModel = ref({
  id: "",
  jobName: "",
  name: "",
  cron: "0 0 9 * * ?",
  concurrent: false,
  method: "",
  order: "desc",
  remark: "",
})

function productChange(value, emptyDevices = false) {
  return new Promise(async resolve => {
    const res = await GET("/iot/device/list", { productId: value });
    if(res.code == 200) {
      devicesOption.value = res.data;
    }
    if (emptyDevices) editModel.value.devices = [];
    resolve();
  })
}
/*
// const editContext = ref(null);
function submit(context, funcConfig) {
  console.log("submit", context, funcConfig);
  // console.log("submit", context.getFormContext());
  // console.log("editContext", editContext.value);
  const { id, name, cron, method, concurrent, remark } = editModel.value;
  const { productId, devices, order, recipient, subject } = editModel.value;
  const list = [];
  devicesOption.value.forEach(item => {
    devices.forEach(device => {
      if(item.uid === device) {
        list.push({ uid: item.uid, deviceName: item.deviceName });
      }
    })
  })
  const params = {
    id, name, cron, concurrent, method, remark
  }
  params.params = JSON.stringify({
    productId, devices: list, order, recipient, subject
  })
  funcConfig.setLoading(true);
  // return false;
  try {
    context.getFormContext().validate().then(
    () => POST("/quartz/task/emailAddOrUpdate", params).then(res => {
      if(res.code == 200) {
        message.success("添加成功");
        resetButtonRef.value.trigger();
        cancelAddButtonRef.value.trigger();
      } else {
        message.error(res.message);
      }
    }))
    .catch(error => {
      message.error(JSON.stringify(error));
    })
  } catch (error) {
    message.error(JSON.stringify(error));
  }
  funcConfig.setLoading(false);
}
*/
async function editLoaded(model) {
  if (model.params) Object.assign(model, JSON.parse(model.params));
  const list = [];
  model.devices.forEach(item => {
    list.push(item.uid);
  })
  model.devices = list;
  await productChange(model.productId);
  editModel.value = model;
}
function prepareParams(data) {
  return new Promise(resolve => {
    // 获取表单数据
    const { id, jobName, name, cron, method, concurrent, remark } = editModel.value;
    const { productId, devices, order, recipient, subject } = editModel.value;
    
    // 构建设备列表
    const list = [];
    devicesOption.value.forEach(item => {
      devices.forEach(device => {
        if(item.uid === device) {
          list.push({ uid: item.uid, deviceName: item.deviceName });
        }
      });
    });
    
    // 返回处理后的参数
    resolve({
      id, jobName, name, cron, concurrent, method, remark,
      params: JSON.stringify({
        productId, devices: list, order, recipient, subject
      })
    });
  });
}
</script>

<template>
  <UView rowKey="id">
    <UViewSearch>
      <URow col="search">
        <UInputItem label="任务名" field="name" />
        <UFuncBtn func="query" url="/quartz/task/emailView">查询</UFuncBtn>
        <UButton func="reset" ref="resetButtonRef">重置</UButton>
        <UFuncBtn func="add" url="/quartz/task/emailAddOrUpdate" v-auth="'iot:emailTask:add'">新增</UFuncBtn>
      </URow>
    </UViewSearch>
    <UViewTable :columns="columns" :scroll="{ x: '100%' }">
      <template #status="{ record }">
        <ABadge v-if="record.status == 'PAUSED'" color="purple" text="暂停" />
        <ABadge v-else-if="record.status == 'COMPLETE'" status="success" text="完成" />
        <ABadge v-else-if="record.status == 'ACQUIRED'" status="processing" text="执行中" />
        <ABadge v-else-if="record.status == 'ERROR'" status="error" text="错误" />
        <ATooltip v-else-if="record.status == 'WAITING'" placement="topLeft" title="等待下一次被调度">
          <ABadge status="warning" text="等待" />
        </ATooltip>
        <ATooltip v-else placement="topLeft" title="等待上一次任务执行完成">
          <ABadge status="default" text="阻塞" />
        </ATooltip>
      </template>
      <template #action="{ record }">
        <UFuncTag func="edit" url="/quartz/task/detail" :data="record" v-auth="'iot:emailTask:edit'">修改</UFuncTag>
        <UFuncTag func="del" url="/quartz/task/del" :data="record" v-auth="'iot:emailTask:del'">删除</UFuncTag>
        <UFuncTag func="ajax" :url="`/quartz/task/status/${record.status == 'PAUSED' ? 'resume' : 'paused'}`"
          :data="record" v-auth="'iot:emailTask:switch'">
          {{ record.status == 'PAUSED' ? '恢复' : '暂停' }}
        </UFuncTag>
        <UFuncTag func="ajax" url="/quartz/task/once" :data="record" v-auth="'iot:emailTask:once'">执行一次</UFuncTag>
      </template>
    </UViewTable>
    <!-- <UViewModal title="定时任务管理" :span="[6, 16]" v-model="editModel" :rules="rules" width="700px"
      @edit="editLoaded"
      @update:context="ctx => editContext = ctx"
    > -->
    <UViewModal title="定时任务管理" :span="[6, 16]" v-model="editModel" :rules="rules" width="700px" @edit="editLoaded">
      <template #default="{ model }">
        <UInputItem field="name" label="任务名" />
        <!-- <UInputItem field="cron" label="cron" /> -->
        <UInputItem field="cron" label="发送周期" extra="用于指定发送邮件的周期">
          <template #addonAfter>
            <a-popover trigger="click">
              <template #content>
                <UCron @change="(value) => editModel['cron'] = value" :cron="editModel['cron']"/>
              </template>
            <span style="cursor: pointer">选择</span>
            </a-popover>
          </template>
        </UInputItem>

        <URadioItem field="concurrent" label="是否并发" :defaultValue="false" :options="BooleanStatus"
          help="指同一任务是否允许同时执行" />
        <USelectItem field="method" label="执行方法" url="/quartz/task/taskMethods" />
        <USelectItem field="productId" label="所属产品" url="/iot/product/productList" :maxTagCount="10"
          :defaultValue="[]" :span="24" :labelCol="{ span: 6 }"
          :wrapperCol="{ span: 16 }"
          :fieldNames="{ label: 'productName', value: 'productId' }"
          @change="value => { productChange(value, true) }"
        />
        <USelectItem field="devices" label="设备" :defaultValue="[]"
          :span="24" :labelCol="{ span: 6 }" :wrapperCol="{ span: 16 }"
          mode="multiple" :maxTagCount="10" showArrow :fieldNames="{ label: 'deviceName', value: 'uid' }" :options="devicesOption">
        </USelectItem>
        <USelectItem field="order" label="排序方式" :defaultValue="['desc']"
          :span="24" :labelCol="{ span: 6 }" :wrapperCol="{ span: 16 }"
          :maxTagCount="10" showArrow :options="OrderStatus">
        </USelectItem>
        <UInputItem field="recipient" label="邮箱地址" />
        <UInputItem field="subject" label="邮件主题" />
        <!--
        <UTextareaItem field="params" label="执行参数">
          <template #extra>
            <span>支持以下格式：</span><br />
            <span>1. 字符串 'hello, ivzone'</span><br />
            <span>2. 数值 3</span><br />
            <span>3. 数组 [3, "5"]</span><br />
            <span>4. json {"a": 3, "b": "hello"}</span>
          </template>
        </UTextareaItem>
        -->
        <UTextareaItem field="remark" label="备注" span="24" />
      </template>
      <template #footer="{ model, context }">
        <UFuncBtn func="cancel" ref="cancelAddButtonRef">取消</UFuncBtn>
        <!-- <UFuncBtn func="submit" @click="submit(model, context)">提交</UFuncBtn> -->
        <UFuncBtn :params="prepareParams" func="submit" url="/quartz/task/emailAddOrUpdate">提交</UFuncBtn>
        <UFuncBtn func="reset">重置</UFuncBtn>
      </template>
    </UViewModal>
  </UView>
</template>

<style scoped></style>