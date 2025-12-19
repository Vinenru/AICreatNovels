<template>
  <div id="app" :class="{ 'white-background': !isGalaxyPath }">
    <GalaxyBackground v-if="isGalaxyPath" />
    <el-config-provider :locale="zhCn">
      <ErrorBoundary>
        <HeaderNav v-if="showHeaderFooter" />
        <el-main :class="{ 'white-background': !isGalaxyPath, 'auth-page': isAuthPage }">
          <router-view v-slot="{ Component }">
            <transition name="fade" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </el-main>
        <Footer v-if="showHeaderFooter" />
      </ErrorBoundary>
    </el-config-provider>
  </div>
</template>

<script setup>
import { ElConfigProvider } from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import { useRoute } from 'vue-router'
import { computed, onMounted, watch } from 'vue'
import HeaderNav from '@/components/HeaderNav.vue'
import Footer from '@/components/Footer.vue'
import ErrorBoundary from '@/components/common/ErrorBoundary.vue'
import GalaxyBackground from '@/components/GalaxyBackground.vue'

const route = useRoute()

// 判断当前路由是否需要显示GalaxyBackground
const isGalaxyPath = computed(() => {
  return route.path === '/'
})

// 判断当前路由是否需要显示HeaderNav和Footer
const showHeaderFooter = computed(() => {
  return !isGalaxyPath.value
})

// 判断当前路由是否为登录/注册页面
const isAuthPage = computed(() => {
  return route.path === '/login' || route.path === '/register'
})

// 动态控制body滚动条显示
const updateBodyScroll = (isGalaxy) => {
  // 登录和注册页面也隐藏滚动条
  const isAuthPage = route.path === '/login' || route.path === '/register'
  if (isGalaxy || isAuthPage) {
    document.body.classList.add('galaxy-page')
  } else {
    document.body.classList.remove('galaxy-page')
  }
}

// 初始化时设置
onMounted(() => {
  updateBodyScroll(isGalaxyPath.value)
})

// 监听路由变化
watch(
  () => isGalaxyPath.value,
  (newValue) => {
    updateBodyScroll(newValue)
  }
)
</script>

<style>
#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: rgba(10, 10, 20, 0.8);
  color: var(--text-primary);
}

#app.white-background {
  background-color: #ffffff;
  color: #000000;
}

.el-main {
  padding: var(--spacing-xl) var(--spacing-lg);
  flex: 1;
  min-height: calc(100vh - 140px);
  background-color: rgba(15, 15, 30, 0.6);
  backdrop-filter: blur(10px);
  border-radius: 0;
  overflow: hidden;
}

.el-main.white-background {
  background-color: #ffffff;
  backdrop-filter: none;
}

/* 确保白色背景下的文本可读性 */
.white-background .el-card,
.white-background .el-input__wrapper,
.white-background .el-button,
.white-background .el-dropdown-menu {
  background-color: rgba(255, 255, 255, 0.9);
}

/* 调整白色背景下的文字颜色 */
.white-background h1,
.white-background h2,
.white-background h3,
.white-background h4,
.white-background h5,
.white-background h6,
.white-background p,
.white-background span {
  color: #000000;
}
/* 为卡片和容器添加半透明背景 */
.card,
.el-card,
.el-input__wrapper,
.el-button,
.el-dropdown-menu {
  background-color: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity var(--transition-base), transform var(--transition-base);
}

.fade-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

.el-main {
  padding: 0 !important;
}

/* 根路径页面隐藏滚动条 */
html, body {
  margin: 0;
  padding: 0;
}

/* 使用body的类来控制滚动条显示 */
body.galaxy-page {
  overflow: hidden;
}

/* 为登录/注册页面设置正确的内边距 */
.el-main.auth-page {
  padding: var(--spacing-xl) var(--spacing-lg) !important;
}
</style>