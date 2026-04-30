import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import App from './App.vue'
import router from './router'
import './router/permission'

const app = createApp(App)
// 创建 Pinia
const store = createPinia()
// 导入持久化插件
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
// Pinia 安装持久化插件
store.use(piniaPluginPersistedstate)
// Vue 安装 Pinia
app.use(store)
app.use(router)

import 'element-plus/dist/index.css'
/* 导入中文国际化文件 */
import zhCn from 'element-plus/es/locale/lang/zh-cn'
/* 为Vue安装ElementPlus, 并配置中文国际化 */
app.use(ElementPlus, {
    locale: zhCn,
})
/* Element-Plus图标 */
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
    app.component(key, component)
}
app.use(ElementPlus)

app.mount('#app')
