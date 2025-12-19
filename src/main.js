import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { useUserStore } from './stores/user'
import ElementPlusPlugin from '@/plugins/elementPlus'
import ErrorHandler from '@/utils/errorHandler'
import '@/assets/styles/global.css'

const app = createApp(App)

// 全局错误处理
app.config.errorHandler = ErrorHandler.globalErrorHandler;

const pinia = createPinia()
app.use(pinia)
app.use(router)
app.use(ElementPlusPlugin)

// Simple initialization without waiting for router
// This prevents race conditions with router navigation
const userStore = useUserStore()
userStore.initializeAuth()

app.mount('#app')
