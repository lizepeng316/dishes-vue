import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: HomeView,
      redirect: '/ingredients',
      children: [
        {
          path: 'ingredients',
          name: 'homeingredientsView',
          component: () => import('../views/ingredients/index.vue')
        },
        {
          path: 'dishes',
          name: 'homeDishesView',
          component: () => import('../views/dishes/index.vue')
        },
        {
          path: 'prepare',
          name: 'homePrepareView',
          component: () => import('../views/prepare/index.vue')
        },
        {
          path: 'order',
          name: 'homeOrderView',
          component: () => import('../views/order/index.vue')
        }
      ]
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/login/index.vue')
    }
  ]
})
/*
全局前置路由守卫
  to:route 要进入的路由
  from:route 从哪个路由进入的
*/
import {userTokenStore} from "@/stores/userTokenStore";
import {ElMessage} from "element-plus";

router.beforeEach((to, from) => {
  const tokenStore = userTokenStore()
  if (to.path == '/login'){
    if (tokenStore.JWT){
      router.push('/')
    }
  }else {
    if (!tokenStore.JWT){
      if(to.path != '/'){
        ElMessage.warning('请先登录')
        router.push({path:'/login',query:{dest:to.fullPath}})
      }else {
        router.push('/login')
      }

    }
  }
})

export default router
