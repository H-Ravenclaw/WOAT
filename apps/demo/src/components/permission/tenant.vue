<script setup name="PermissionTenant">
import { ref, inject } from "vue";
import { TenantStatus } from "@/utils/StatusConsts";
import {POST} from "@/utils/request";
import CoreConsts from "@/components/CoreConsts";
import { msgSuccess, msgWarn } from "@/utils/message";
import { LinkViewContextKey } from "@/utils/ProvideKeys";
import { $View } from "@/components/view/Context";

const props = defineProps([ "editURL", "child" ])
const { editURL, child } = props
let uid = "permission_tenant"
let linkviewUID = uid
if (child) { 
  uid += "child"
  linkviewUID = uid
}

let columns = ref([
  // {field: "tenantId", title: "公司编号"},
  {field: "companyName", title: "公司名称"},
  {field: "contactUserName", title: "联系人"},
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
  {title: '操作', field: 'action', type: 'action', width: 140, fixed: 'right'},
]);
const searchModel = ref();
let entity = {}
const linkContext = inject(LinkViewContextKey);

function childOpen (data) {
  entity = data
}

function setTenant (v) {
  bind(entity, v.data.tenantId)
}
function bind (entity, attachmentID) {
  POST(editURL, Object.assign(entity, { tenantId: attachmentID }))
  .then(({ code, message, data }) => {
    if (code == CoreConsts.SuccessCode) {
      msgSuccess("绑定公司成功！");
      // 刷新主页面表格
      if (linkContext) {
        const $view = linkContext.getViewContext()['__$View'] || new $View(linkContext.getViewContext());
        $view.queryByFunc(linkContext);
      }
    } else {
      msgWarn(message || "绑定公司失败！");
    }
  })
  .catch(e => {
    console.error('绑定公司失败', e)
    msgWarn(message || "绑定公司失败！");
  })
}

</script>
<template>
<UDrawer :uid="uid" placement="top" title="绑定公司" @open="childOpen" height="100%">
    <ULinkView :uid="linkviewUID">
    <UViewSearch v-model="searchModel">
      <URow col="search">
        <UInputItem field="companyName" label="公司名称" :allowClear="true"/>
        <UInputItem field="contactUserName" label="联系人" :allowClear="true"/>
        <UInputItem field="contactPhone" label="联系电话" :allowClear="true"/>
        <USelectItem field="status" label="公司状态" :options="TenantStatus" allowClear />
        <UButton func="query" url="/core/tenant/view">搜索</UButton>
        <UButton func="reset">重置</UButton>
      </URow>
    </UViewSearch>
  <UViewTable :columns="columns" :scroll="{x: 1200}">
    <template #status="{record, text, value}">
      <ABadge v-if="text=='enabled'" status="processing" color="#87d068" :text="value" />
      <ABadge v-else status="warning" :text="value" />
    </template>
    <template #action="{record}">
      <UTag func="edit" :data="record" v-auth="'core:tenant:edit'" @click="setTenant">设为所属公司</UTag>
    </template>
  </UViewTable>
  </ULinkView>
</UDrawer>
</template>
<style scoped> </style>
