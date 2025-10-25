<script setup name="Role">
import {ref} from "vue";
import { PermissionList } from "@/utils/StatusConsts";

let status = ref([
  {label: '启用', value: 'enabled'}, {label: '禁用', value: 'disabled'}
])
let columns = [
  {field: 'name', title: '名称', width: 180},
  {field: 'status', title: '状态', options: status.value, width: 56},
  {field: 'sort', title: '排序', width: 56},
  {field: 'remark', title: '备注'},
  {field: 'createTime', title: '创建时间', type: 'datetime', picker: 'date', width: 160},
  {field: 'action', title: '操作', type: 'action', width: 300}
]
let rules = {
  name: {required: true, message: '角色名称必填'}
}

let accessModel = ref({menuIds: []});
let checkedValue = ref(false);

function checked(e) {
  if(e.target.checked) {
    let allKeys = this.$refs['funcMenus'].getAllKeys();
    this.accessModel.menuIds = allKeys;
  } else {
    this.accessModel.menuIds = [];
  }
}
function expanded(type) {
  if(type == 'open') {
    this.$refs['funcMenus'].setExpandedAllKeys();
  } else {
    this.$refs['funcMenus'].setExpandedKeys([])
  }
}

/* permission */
const permissionModel = ref({
  name: "",
  dataScope: "",
})

</script>

<template>
  <UView name="角色管理" urlAuth>
    <UViewSearch ref="ivzForm">
      <UInputItem label="角色名称" field="name" />
      <URadioItem label="状态" field="status" :options="status"/>
      <template #func>
        <UButton func="query" url="/core/role/view">搜索</UButton>
        <UButton func="reset">重置</UButton>
        <UButton func="add" url="/core/role/add" v-auth="'core:role:add'">新增</UButton>
      </template>
    </UViewSearch>
    <UViewTable :columns="columns" :scroll="{x: 1200}">
      <template #c_action="{record}">
        <UTag func="edit" :data="record" url="/core/role/edit" v-auth="'core:role:edit'">修改</UTag>
        <UTag func="del" :data="record" url="/core/role/del" v-auth="'core:role:del'">删除</UTag>
        <UTag func="edit" url="/core/role/func" uid="access" :data="record" v-auth="'core:role:assignMenu'">菜单权限</UTag>
        <UTag func="edit" url="/core/role/edit" :data="record" v-auth="'core:role:assignData'" uid="permission">数据权限</UTag>
      </template>
    </UViewTable>
    <UViewModal :span="[5, 16]" :rules="rules" title="角色管理">
      <UInputItem label="角色名称" field="name"  :maxlength="18"/>
      <URadioItem label="状态" field="status" :options="status" defaultValue="enabled"/>
      <UInputNumberItem label="排序" field="sort" :defaultValue="10"/>
      <UTextareaItem label="备注" field="remark" :maxlength="256" />
      <template #footer="{model}">
        <UButton func="cancel">取消</UButton>
        <UButton func="submit" :url="model.id ? '/core/role/edit' : '/core/role/add'">提交</UButton>
        <UButton func="reset">重置</UButton>
      </template>
    </UViewModal>
    <UFormDrawer v-model="accessModel" uid="access" title="分配菜单权限" placement="left" width="580">
      <template #default="{model}">
        &nbsp;<a-button @click="() => expanded('close')">折叠</a-button>
        &nbsp;<a-button type="primary" @click="() => expanded('open')">展开</a-button>
        <a-checkbox style="float: right" v-model:checked="checkedValue" @change="checked">全选</a-checkbox>

        <UTree field="menuIds" url="/core/role/allMenus" :checkStrictly="false"
               showLine checkable ref="funcMenus" style="margin-top: 12px"/>
      </template>
      <template #footer>
        <UButton func="submit" url="/core/role/perm">提交</UButton>
        <UButton func="cancel">取消</UButton>
        <UButton func="reset">重置</UButton>
      </template>
    </UFormDrawer>
    <UFormModal uid="permission" v-model="permissionModel" :span="[5, 16]" title="分配数据权限">
      <div class="permissionRoleName">
      <UInputItem label="角色名称" field="name" :maxlength="18" :disabled="true" />
      </div>
      <USelectItem field="dataScope" label="权限范围" :options="PermissionList" />
      <template #footer="{model}">
        <UButton func="cancel">取消</UButton>
        <UButton func="submit" :url="model.id ? '/core/role/edit' : '/core/role/add'">提交</UButton>
        <UButton func="reset">重置</UButton>
      </template>
    </UFormModal>
  </UView>
</template>

<style scoped>
.permissionRoleName :deep(input:disabled) {
  border: none;
  color: rgba(0, 0, 0, 0.88);
  background: none;
}
</style>
