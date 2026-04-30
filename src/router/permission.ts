import router from './index'
import { useUserInfoStore } from '@/stores/useUserInfoStore'

// router.beforeEach((to) => {
//   const userStore = useUserInfoStore()
//
//   // 基础阶段：暂时关闭登录拦截，允许直接访问任意路由
//   // 后续需要登录流程时，再恢复未登录跳转逻辑
//   void userStore
//   void to
//   return true
// })

