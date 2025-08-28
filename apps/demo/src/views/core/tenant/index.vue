<script setup name="Tenant">
import {ref, reactive} from "vue";
import dayjs from 'dayjs';
import { PhoneValidator } from "@/utils/Validator";
import { TenantStatus } from "@/utils/StatusConsts";
let columns = ref([
  // {field: "tenantId", title: "公司编号"},
  {field: "companyName", title: "公司名称", width: 120 },
  {field: "contactUserName", title: "联系人", width: 120 },
  {field: "contactPhone", title: "联系电话", width: 120 },
  { field: "licenseNumber", title: "统一社会信用代码",  width: 180 },
  {field: "address", title: "地址"},
  {field: "intro", title: "公司简介"},
  {field: "domain", title: "域名"},
  {field: "remark", title: "备注"},
  // {field: "packageId", title: "套餐编号"},
  { field: "expireTime", title: "过期时间", type: 'date', format: 'YYYY-MM-DD HH:mm:ss', width: 180 },
  {field: "accountCount", title: "用户数量"},
  // {field: "delFlag", title: "删除标志"},
  // {field: "createDept", title: "创建部门"},
  // {field: "createBy", title: "创建者"},
  // {field: "createTime", title: "创建时间"},
  // {field: "updateBy", title: "更新者"},
  // {field: "updateTime", title: "更新时间"},
  {field: "status", title: "公司状态", options: TenantStatus, fixed: 'right'},
  {field: 'action', title: '操作', type: 'action', fixed: 'right', width: 180},
]);

let rules = reactive({
  companyName: {required: true, message: '公司名称必填'},
  contactUserName: {required: true, message: '联系人必填', },
  contactPhone: {required: true, validator: PhoneValidator },
  licenseNumber: {required: true, message: '统一社会信用代码必填'},
  address: {required: true, message: '地址必填'},
  expireTime: {required: true, message: '过期时间必填'},
})

let editModel = ref({});
let searchModel = ref();

function handleExpireTimeChange (date) {
this.editModel.expireTime = date;
}
function formatSubmitData(model) {
  const submitModel = { ...model }; // 克隆模型以避免直接修改
  // 检查 expireTime 是否是 dayjs 对象
  if (submitModel.expireTime && typeof submitModel.expireTime.valueOf === 'function') {
    submitModel.expireTime = submitModel.expireTime.valueOf();
  }
  return Promise.resolve(submitModel); // 框架要求返回 Promise
}

function handleEdit (editModel) {
  if (editModel.id) {
    editModel.expireTime = dayjs(editModel.expireTime)
  }
} 
</script>
<template>
<UView name="租户">
<UViewSearch v-model="searchModel">
<URow col="search">
  <UInputItem field="companyName" label="公司名称" :allowClear="true"/>
  <UInputItem field="contactUserName" label="联系人" :allowClear="true"/>
  <UInputItem field="contactPhone" label="联系电话" :allowClear="true"/>
  <USelectItem field="status" label="公司状态" :options="TenantStatus" allowClear />
  <UButton func="query" url="/core/tenant/view">搜索</UButton>
  <UButton func="reset">重置</UButton>
  <UButton func="add" url="/core/tenant/add" v-auth="'core:tenant:add'">新增</UButton>
</URow>
</UViewSearch>
<UViewModal title="公司管理" :span="[7, 14]" v-model="editModel" :rules="rules" @edit="handleEdit">
<template #default="{model}">
  <!-- <UInputItem field="tenantId" label="租户编号" /> -->
  <UInputItem field="companyName" label="公司名称" />
  <UInputItem field="contactUserName" label="联系人" />
  <UInputItem field="contactPhone" label="联系电话" />
  <UInputItem field="licenseNumber" label="统一社会信用代码" />
  <UInputItem field="address" label="地址" />
  <UInputItem field="intro" label="公司简介" />
  <UInputItem field="domain" label="域名" />
  <UInputItem field="remark" label="备注" />
  <!-- <UInputNumberItem field="packageId" label="套餐编号" /> -->
  <!-- <UDatePickerItem field="expireTime" label="过期时间" @change="handleExpireTimeChange" /> -->
  <UDatePickerItem field="expireTime" label="过期时间" />
  <UInputNumberItem field="accountCount" label="用户数量" :defaultValue="-1"/>
  <!-- <USelectItem field="status" label="租户状态" :options="TenantStatus" /> -->

  <!-- <UInputItem field="delFlag" label="删除标志" defaultValue="0"/> -->
  <!-- <UInputNumberItem field="createDept" label="创建部门" /> -->
</template>
<template #footer>
  <UButton func="cancel">取消</UButton>
  <UButton func="submit" url="/core/tenant/saveOrUpdate" :params="formatSubmitData">提交</UButton>
  <UButton func="reset">重置</UButton>
</template>
</UViewModal>
<UViewTable :columns="columns" :scroll="{x: 1200}">
  <template #status="{record, text, value}">
    <ABadge v-if="text=='enabled'" status="processing" color="#87d068" :text="value" />
    <ABadge v-else status="warning" :text="value" />
  </template>
  <template #action="{record}">
    <UTag func="edit" :data="record" url="/core/tenant/edit" v-auth="'core:tenant:edit'">修改</UTag>
    <UTag func="ajax:confirm" :data="{id: record['id']}" :url="`/core/tenant/switch/${record['status'] == 'enabled' ? 'disabled' : 'enabled'}`" method="GET"
      v-auth="'core:tenant:edit'" :config="{confirmTitle: `确认${record['status'] == 'enabled' ? '停用' : '启用'}公司[${record.companyName}]`, confirmContent: `${record['status'] == 'enabled' ? '如果停止将导致绑定此公司的所有产品暂停服务' : '如果启用将恢复绑定到此公司的所有产品服务'}`}">
      {{record['status'] == 'enabled' ? '停用' : '启用'}}
    </UTag>
    <UTag func="del" :data="record" url="/core/tenant/del" v-auth="'core:tenant:del'">删除</UTag>
  </template>
</UViewTable>
</UView>
</template>
<style scoped> </style>
