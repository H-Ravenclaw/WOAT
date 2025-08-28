import { ref } from "vue";
/**
 * 状态常量
 */
export const BooleanStatus = ref([
    {label: '是', value: true},
    {label: '否', value: false},
])
export const SuccessStatus = [
    {label: '成功', value: 'true'},
    {label: '失败', value: 'false'},
]
export const OrderStatus = ref([
  { label: '正序', value: 'asc' },
  { label: '倒序', value: 'desc' },
])
export const StateStatus = [
  { label: '暂停', value: 'PAUSED' },
  { label: '完成', value: 'COMPLETE' },
  { label: '错误', value: 'ERROR' },
  { label: '等待', value: 'WAITING' },
  { label: '正常', value: 'ACQUIRED' },
  { label: '阻塞', value: 'BLOCKED' },
]
export const PermissionList = ref([
  { label: "所有数据权限", value: "1" },
  { label: "本部门及以下数据权限", value: "3" },
  { label: "仅本人数据权限", value: "5" },
])

export const TenantStatus = ref([
  { label: "正常", value: "enabled" },
  { label: "停用", value: "disabled" },
])
