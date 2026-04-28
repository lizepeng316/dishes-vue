<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useUserInfoStore } from '@/stores/useUserInfoStore'

const router = useRouter()
const userStore = useUserInfoStore()

function logout() {
  userStore.clearAuth()
  router.push('/login')
}
</script>

<template>
  <el-header height="56px" class="header">
    <div class="left">后台管理</div>
    <div class="right">
      <el-text v-if="userStore.username">{{ userStore.username }}</el-text>
      <el-button type="danger" plain size="small" @click="logout">退出</el-button>
    </div>
  </el-header>
</template>

<style scoped>
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--el-border-color);
}
.right {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}
</style>

