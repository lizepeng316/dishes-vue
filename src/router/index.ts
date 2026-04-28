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
      path: '/home',
      redirect: '/ingredients'
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/login/index.vue')
    }
  ]
})

export default router
