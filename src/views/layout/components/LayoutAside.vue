<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <el-aside width="200px" class="aside">
    <div class="brand">dishes-vue</div>
    <el-menu :default-active="route.path" router>
      <el-menu-item index="/home">首页</el-menu-item>
    </el-menu>
  </el-aside>
</template>

<style scoped>
.aside {
  border-right: 1px solid var(--el-border-color);
}
.brand {
  height: 56px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  font-weight: 600;
}
</style>

