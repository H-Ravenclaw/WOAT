<script setup name="PermissionComponent">
import { useStore } from "vuex";

const props = defineProps([ "record", "child", "clip" ])
const { record, child, clip } = props
let tenantUID = "permission_tenant"
let ownerUID = "permission_owner"
if (child) {
  tenantUID += "child"
  ownerUID += "child"
}

let user = useStore().getters['sys/user'];
</script>

<template>
  <div class="permissionTags" v-if="user.roleNames === '超级管理员'">
    <UFuncTag func="open" :uid="tenantUID" :data="record">修改公司</UFuncTag>
    <UFuncTag v-if="!clip" func="open" :uid="ownerUID" :data="record">修改用户</UFuncTag>
  </div>
</template>

<style scoped>
.permissionTags {
  padding-top: 0.6rem;
  display: flex;
  gap: 10px;
  justify-content: center;
}
</style>