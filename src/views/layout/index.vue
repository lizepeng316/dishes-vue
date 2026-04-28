<script setup lang="ts">
import { defineAsyncComponent } from 'vue'

const LayoutAside = defineAsyncComponent(() => import('./components/LayoutAside.vue'))
const LayoutHeader = defineAsyncComponent(() => import('./components/LayoutHeader.vue'))
const LayoutMain = defineAsyncComponent(() => import('./components/LayoutMain.vue'))
</script>

<template>
  <el-container class="layout">
    <LayoutAside />
    <el-container>
      <LayoutHeader />
      <LayoutMain />
    </el-container>
  </el-container>
</template>

<style scoped>
.layout {
  height: 100vh;
}
</style>

