<template>
  <UView name="大屏管理" rowKey="id">
    <UViewSearch v-model="searchModel">
      <URow col="search">
        <UInputItem field="dashboardName" label="大屏名称" allowClear/>
        <UInputItem field="deviceName" label="设备名称" allowClear/>
        <UButton func="query" url="/iot/dashboard/view" ref="searchRef">搜索</UButton>
        <UButton func="reset">重置</UButton>
        <UButton v-if="user.roleNames === '超级管理员'" func="add">新增</UButton>
      </URow>
    </UViewSearch>

    <UViewTable :columns="columns" :scroll="{x: 1400}">
      <template #thumbnail="{text}">
        <a-image v-if="text" :src="fullUrl(text)" :width="140" :height="84" :preview="true" style="object-fit: cover; border-radius: 6px;" />
        <span v-else>—</span>
      </template>
      <template #action="{record}">
        <UTag v-if="user.roleNames === '超级管理员'" func="edit" :data="record" url="/iot/dashboard/edit">修改</UTag>
        <UTag v-if="user.roleNames === '超级管理员'" func="del" :data="record" url="/iot/dashboard/del">删除</UTag>
        <div class="actionContainer">
          <div class="actionRow">
            <PermissionComponent :record="record" />
          </div>
          <div class="actionRow" v-if="user.roleNames === '超级管理员'">
            <a-button type="link" @click="openDeviceEdit(record)">修改设备</a-button>
          </div>
          <div class="actionRow">
            <a-button type="link" class="view-btn" @click="viewDashboard(record)">查看大屏</a-button>
          </div>
        </div>
      </template>
    </UViewTable>

    <UViewModal title="大屏管理" :span="[6, 16]" v-model="editModel" :rules="rules" @edit="onMainEdit">
      <template #default>
        <UInputItem field="dashboardName" label="大屏名称" :maxlength="64" />
        <USelectItem field="__deviceNames" label="选择设备" :options="deviceSource" mode="multiple" allowClear />
        <UInputItem field="url" label="访问地址" :maxlength="360" />
        <UInputItem field="thumbnail" label="缩略图" :maxlength="360">
          <template #addonAfter>
            <span style="cursor: pointer" @click="openUpload">上传</span>
          </template>
        </UInputItem>
        <div v-if="editModel.thumbnail" style="margin-top: 8px; margin-bottom: 20px; text-align: center;">
          <a-image :src="fullUrl(editModel.thumbnail)" :width="360" :height="216" :preview="true" style="object-fit: cover; border-radius: 8px;" />
        </div>
      </template>
      <template #footer>
        <UButton func="cancel">取消</UButton>
        <UButton func="submit" url="/iot/dashboard/saveOrUpdate" :params="formatMainSubmit" :callback="reloadList">提交</UButton>
        <UButton func="reset">重置</UButton>
      </template>
    </UViewModal>

    <IvzUploadModal ref="uploadRef" :upload="{ multiple: false, submit: uploadSubmit }" title="上传缩略图" tip="上传中..." />
    <a-modal v-model:open="deviceVisible" title="修改设备" @ok="submitDevice" @cancel="() => deviceVisible=false">
      <a-spin :spinning="deviceLoading">
        <a-form layout="vertical">
          <a-form-item label="选择设备" required>
            <a-select
              v-model:value="deviceModel.deviceNames"
              mode="multiple"
              :options="deviceSource"
              placeholder="请选择设备"
              :notFoundContent="deviceLoading ? '加载中...' : '暂无可选设备'"
            />
          </a-form-item>
        </a-form>
      </a-spin>
    </a-modal>
    <OwnerComponent editURL="/iot/dashboard/saveOrUpdate" />
    <TenantComponent editURL="/iot/dashboard/saveOrUpdate" />
  </UView>
</template>
<!-- 设备功能 -->
<script>
import {ref, reactive} from "vue";
import PermissionComponent from "@/components/permission/index.vue";
import OwnerComponent from "@/components/permission/owner.vue";
import TenantComponent from "@/components/permission/tenant.vue";
import IvzUploadModal from "@/components/modal/IvzUploadModal.vue";
import CoreConsts from "@/components/CoreConsts";
import {urlConfig} from "@/utils/request";
import env from "@/env";
import { useStore } from "vuex";

export default {
  name: "Bs",
  components: { PermissionComponent, OwnerComponent, TenantComponent, IvzUploadModal },
  setup() {
    let columns = ref([
      {field: "thumbnail", title: "缩略图", width: 180, align: 'center'},
      {field: "dashboardName", title: "大屏名称", width: 200, resizable: true},
      {field: "deviceName", title: "设备名称", width: 200, resizable: true},
      {field: "createTime", title: "创建时间", type: 'date', format: 'YYYY-MM-DD', width: 130},
      {field: "tenantName", title: "所属公司", width: 80, fixed: 'right'},
      {field: "userName", title: "所属用户", width: 80, fixed: 'right'},
      {field: 'action', title: '操作', type: 'action', fixed: 'right', width: 180},
    ]);

    let rules = reactive({
      dashboardName: {required: true, message: '大屏名称必填'},
      url: {required: true, message: '访问地址必填'},
    });

    let editModel = ref({});
    let searchModel = ref({});
    let uploadRef = ref();
    let deviceModel = ref({});
    let deviceSource = ref([]);
    let deviceVisible = ref(false);
    let deviceLoading = ref(false);
    let user = useStore().getters['sys/user'];
    return {columns, rules, editModel, searchModel, uploadRef, deviceModel, deviceSource, deviceVisible, deviceLoading, user}
  },
  methods: {
    fullUrl(path) {
      if(!path) return path;
      const p = String(path);
      if(/^https?:\/\//i.test(p)) return p;
      const base = (urlConfig.httpUrl || '').replace(/\/$/, '');
      const clean = p.replace(/^\/+/, '');
      return base ? `${base}/${clean}` : p;
    },
    viewDashboard(record) {
      console.log(record.deviceName)
      const raw = String(record?.url || '').trim();
      if (!raw) {
        this.$msg.warn('无有效访问地址');
        return;
      }
      if (/^https?:\/\//i.test(raw)) {
        window.open(raw, '_blank');
        return;
      }
      const base = (env?.hostAddress || '').replace(/\/$/, '');
      const url = raw.replace(/^\/+/, '');
      if (!base) {
        this.$msg.warn('未配置 hostAddress');
        return;
      }
      const target = `${base}/screens/${url}?params=${encodeURIComponent(btoa(record.deviceName))}`;
      window.open(target, '_blank');
    },
    openUpload() {
      this.$refs.uploadRef.switchActive(true);
    },
    uploadSubmit(fileList) {
      return new Promise((resolve, reject) => {
        const formData = new FormData();
        if(fileList && fileList.length > 0) {
          const first = fileList[0];
          const raw = first.originFileObj || first;
          formData.append('file', raw);
        }

        this.$http.post('/common/upload/dashboard', formData, {
          headers: {'Content-Type': 'multipart/form-data'}
        }).then(({code, data, message}) => {
          if(code == CoreConsts.SuccessCode) {
            this.editModel['thumbnail'] = data;
            this.$msg.success('上传成功');
            resolve();
          } else {
            this.$msg.error(message || '上传失败');
            reject(message);
          }
        }).catch(err => {
          this.$msg.error(err?.message || err || '上传异常');
          reject(err);
        })
      })
    },
    openDeviceEdit(record) {
      const names = typeof record.deviceName === 'string' && record.deviceName.trim().length
        ? record.deviceName.split(',').map(s => s.trim()).filter(Boolean)
        : [];
      this.deviceModel = { id: record.id, deviceNames: names };
      this.deviceVisible = true;
      this.deviceLoading = true;
      this.loadDevices();
    },
    onMainEdit(model) {
      // 打开新增/编辑弹窗时初始化多选值，并加载设备选项
      const names = typeof model.deviceName === 'string' && model.deviceName.trim().length
        ? model.deviceName.split(',').map(s => s.trim()).filter(Boolean)
        : [];
      // 用于多选绑定的临时字段，不参与直传
      this.editModel.__deviceNames = names;
      // 加载设备源
      this.deviceLoading = true;
      this.loadDevices();
    },
    formatMainSubmit(model) {
      // 将多选的设备名转换为后端字段，仅提交名称
      const submit = { ...model };
      const names = Array.isArray(this.editModel.__deviceNames) ? this.editModel.__deviceNames : [];
      submit.deviceNames = names;
      submit.deviceName = names.join(',');
      // 清除前端临时字段
      delete submit.__deviceNames;
      return Promise.resolve(submit);
    },
    async loadDevices() {
      try {
        const { code, data, message } = await this.$http.get('/iot/dtu/view', {
          params: {
            size: 9999,
            current: 1
          }
        });
        if (code === CoreConsts.SuccessCode) {
          // 兼容多种返回结构：数组或分页对象（records/rows/list）
          const rawList = Array.isArray(data) ? data : (data?.records || data?.rows || data?.list || []);
          // 只取子设备（deviceType === 'Child'）
          const list = rawList.filter(it => it?.deviceType === 'Child');
          // 选项使用设备名作为 label 和 value，便于直接提交名称
          this.deviceSource = list.map(it => ({ label: it.name, value: it.name }));
        } else {
          this.$msg.error(message || '设备列表加载失败');
        }
      } catch (e) {
        this.$msg.error('设备列表加载失败');
      } finally {
        this.deviceLoading = false;
      }
    },
    submitDevice() {
      const names = Array.isArray(this.deviceModel.deviceNames) ? this.deviceModel.deviceNames : [];
      const payload = {
        id: this.deviceModel.id,
        // 仅提交设备名：提供数组和逗号串两种字段，便于后端兼容
        deviceNames: names,
        deviceName: names.join(',')
      };
      this.$http.post('/iot/dashboard/saveOrUpdate', payload).then(({code, message}) => {
        if(code == CoreConsts.SuccessCode) {
          this.$msg.success('修改设备成功');
          this.deviceVisible = false;
          this.deviceModel = {};
          // 刷新列表
          this.reloadList();
        } else {
          this.$msg.error(message || '修改设备失败');
        }
      }).catch(err => {
        this.$msg.error(err?.message || '修改设备异常');
      })
    },
    reloadList() {
      // 统一的刷新方法，触发搜索按钮
      if (this.$refs.searchRef && typeof this.$refs.searchRef.click === 'function') {
        this.$refs.searchRef.click();
      }
    }
  },
  mounted() {
    // 显式触发一次查询，确保进入页面即可加载列表
    this.$nextTick(() => {
      this.reloadList();
    })
  }
}
</script>
<style scoped>
.actionContainer {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.actionRow {
  width: 100%;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 8px;
}

.actionRow + .actionRow {
  margin-top: 6px;
}

/* 统一操作区内按钮/链接样式（包括 PermissionComponent 内部） */
.actionContainer :deep(.ant-btn-link),
.actionContainer :deep(button.ant-btn-link),
.actionContainer :deep(a.ant-btn),
.actionContainer :deep(a.btn-link) {
  padding: 2px 10px;
  height: auto;
  line-height: 1.6;
  border: none;
  background: #e6f4ff;
  color: #0958d9;
  font-size: 13px;
  border-radius: 4px;
}

/* 去除多余的外间距，保持单行对齐 */
.actionContainer :deep(.ant-btn) {
  margin: 0 !important;
}

/* 查看按钮采用独立风格（黄色系），与其余操作区区分 */
.actionContainer :deep(.view-btn.ant-btn-link) {
  font-size: 14px;
  font-weight: bold;
  letter-spacing: 1px;
  background: #fffbe6;
  color: #b37feb;
  border: 1px solid #ffe58f;
  padding: 2px 12px;
}

.actionContainer :deep(.view-btn.ant-btn-link:hover),
.actionContainer :deep(.view-btn.ant-btn-link:focus),
.actionContainer :deep(.view-btn.ant-btn-link:active) {
  background: #fff1b8;
  border-color: #ffd666;
}
</style>
