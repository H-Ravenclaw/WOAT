<script setup name="PermissionOwner">
import {ref, reactive, inject} from "vue";
import {POST} from "@/utils/request";
import CoreConsts from "@/components/CoreConsts";
import { msgSuccess, msgWarn } from "@/utils/message";
import { LinkViewContextKey } from "@/utils/ProvideKeys";
import { $View } from "@/components/view/Context";

const props = defineProps([ "editURL", "child" ])
const { editURL, child } = props
let uid = "permission_owner"
let linkviewUID = uid
if (child) { 
  uid += "child"
  linkviewUID = uid
}

let columns = reactive([
  {title: '用户账号', field: 'account', width: 150},
  {title: '用户昵称', field: 'name', width: 150, ellipsis: true},
  {title: '所属部门', field: 'orgName', width: 120, ellipsis: true},
  {title: '所属岗位', field: 'postName', width: 180, ellipsis: true},
  {title: '手机', field: 'phone', width: 110},
  {title: '邮箱', field: 'email', ellipsis: true, width: 130},
  {title: '性别', field: 'sex', dict: 'core_sex', width: 60},
  {title: '状态', field: 'status', dict: 'sys_func_status', width: 60},
  {title: '创建时间', field: 'createTime', width: 120},
  {title: '操作', field: 'action', type: 'action', width: 140, fixed: 'right'},
])

let searchModel = ref({});
let searchRef = ref();
let entity = {}
const linkContext = inject(LinkViewContextKey);

function childOpen (data) {
  entity = data
}
function setOwner (v) {
  bind(entity, v.data.id)
}
function bind (entity, attachmentID) {
  POST(editURL, Object.assign(entity, { createBy: attachmentID }))
  .then(({ code, message, data }) => {
    if (code == CoreConsts.SuccessCode) {
      msgSuccess("绑定用户成功！");
      // 刷新主页面表格
      if (linkContext) {
        const $view = linkContext.getViewContext()['__$View'] || new $View(linkContext.getViewContext());
        $view.queryByFunc(linkContext);
      }
    } else {
      msgWarn(message || "绑定用户失败！");
    }
  })
  .catch(e => {
    console.error('绑定用户失败', e)
    msgWarn(message || "绑定用户失败！");
  })
}
function selectParent(selectedKeys) {
  searchModel.value['orgId'] = selectedKeys[0];
  searchRef.value && searchRef.value.trigger();
}

</script>

<template>
    <UDrawer :uid="uid" placement="top" title="绑定用户" @open="childOpen" height="100%">
    <ULinkView :uid="linkviewUID">
    <U2Col>
      <template #left>
        <ACard :bordered="false">
          <UTree url="/core/org/parent" selectable blockNode showLine defaultExpandAll @select="selectParent" />
        </ACard>
      </template>
      <template #right>
        <UViewSearch v-model="searchModel">
          <URow col="search">
            <UInputItem field="name" label="用户昵称"/>
            <UInputItem field="account" label="用户帐号"/>
            <UInputItem field="phone" label="用户手机"/>
            <URadioItem field="status" label="用户状态" dict="sys_func_status"/>
            <UTreeSelectItem field="orgId" label="所属部门" url="/core/org/parent"
                             labelField="name" valueField="id"/>
            <UButton func="query" url="/core/admin/view" ref="searchRef">搜索</UButton>
            <UButton func="reset">重置</UButton>
          </URow>
        </UViewSearch>
        <UViewTable :columns="columns" :scroll="{x: 1000}">
          <template #action="{record}">
            <UTag func="edit" :data="record" url="/core/tenant/edit" v-auth="'core:tenant:edit'" @click="setOwner">设为所属用户</UTag>
          </template>
        </UViewTable>
      </template>
    </U2Col>
    </ULinkView>
    </UDrawer>
</template>


<style scoped>

</style>
