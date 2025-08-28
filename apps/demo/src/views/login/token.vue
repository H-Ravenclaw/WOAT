<template>
  <div class="token-login">
    <div class="card">
      <h2>Token 登录</h2>
      <p class="desc">请输入后端颁发的访问 Token 完成登录</p>
      <form @submit.prevent="onSubmit">
        <input
          v-model="token"
          type="text"
          class="input"
          placeholder="access_token"
          autocomplete="off"
        />
        <div class="actions">
          <button class="btn" type="submit" :disabled="submitting">登录</button>
          <button class="btn ghost" type="button" @click="onClear">清空</button>
        </div>
        <p v-if="error" class="error">{{ error }}</p>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import CoreConsts from '@/components/CoreConsts'

const router = useRouter()
const token = ref('')
const error = ref('')
const submitting = ref(false)

function onClear() {
  token.value = ''
  error.value = ''
}

async function onSubmit() {
  error.value = ''
  if (!token.value || token.value.trim().length === 0) {
    error.value = 'Token 不能为空'
    return
  }
  try {
    submitting.value = true
    // 写入到本地存储，axios 拦截器会自动带上该头部
    localStorage.setItem(CoreConsts.AccessToken, token.value.trim())
    // 跳转到首页，触发正常的初始化流程
    await router.replace('/')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.token-login { display:flex; align-items:center; justify-content:center; min-height: 100vh; background: #0f172a; padding: 24px; }
.card { width: 100%; max-width: 420px; background: #0b1224; border: 1px solid #1e293b; border-radius: 12px; padding: 24px; box-shadow: 0 10px 30px rgba(0,0,0,.4); }
h2 { margin: 0 0 6px; color: #e2e8f0; font-weight: 600; }
.desc { margin: 0 0 16px; color: #94a3b8; font-size: 13px; }
.input { width: 100%; padding: 12px 14px; border-radius: 8px; border: 1px solid #334155; background: #0b1224; color: #e2e8f0; outline: none; transition: border .2s; }
.input:focus { border-color: #3b82f6; }
.actions { display:flex; gap: 10px; margin-top: 14px; }
.btn { flex:1; padding: 10px 14px; border-radius: 8px; border: 1px solid #3b82f6; background: #3b82f6; color: #fff; cursor: pointer; font-weight: 600; }
.btn:disabled{ opacity:.6; cursor:not-allowed; }
.btn.ghost{ background: transparent; color:#cbd5e1; border-color:#475569; }
.error { color: #ef4444; margin-top: 10px; font-size: 13px; }
</style>
