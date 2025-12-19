<template>
  <el-header class="header-nav">
    <div class="nav-container">
      <div class="logo">
        <router-link to="/home" class="logo-link">
          <img src="@/assets/logo2.png" alt="Logo" class="logo-image" />
          <h1>未来笔触</h1>
        </router-link>
      </div>
      <nav class="nav-menu">
        <router-link to="/home" class="nav-link">首页</router-link>
        <router-link to="/novels" class="nav-link">小说列表</router-link>
        <router-link to="/novels/create" class="nav-link" v-if="userStore.isAuthenticated">创作</router-link>
        <router-link to="/profile" class="nav-link" v-if="userStore.isAuthenticated">个人资料</router-link>
        
        <div class="user-section" v-if="userStore.isAuthenticated">
          <el-dropdown>
            <span class="user-dropdown">
              <el-avatar 
                :size="32" 
                :src="getAvatarUrl()"
                @error="handleAvatarError"
              >
                {{ safeUser.username ? getInitial(safeUser.username) : '' }}
              </el-avatar>
              <span class="username">{{ safeUser.username || '' }}</span>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="navigateTo('/profile')">个人资料</el-dropdown-item>
                <el-dropdown-item @click="handleLogout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
        <div class="auth-buttons" v-else>
          <router-link to="/login" class="btn-login">登录</router-link>
          <router-link to="/register" class="btn-register">注册</router-link>
        </div>
      </nav>
    </div>
  </el-header>
</template>

<script setup>
import { onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { getUserAvatar, generateAvatarPlaceholder } from '@/utils/placeholder'

const router = useRouter()
const userStore = useUserStore()

// 导航到指定路由的通用方法
const navigateTo = (route) => {
  router.push(route)
}

// 在组件挂载时尝试获取用户信息
onMounted(async () => {
  if (userStore.isAuthenticated && !userStore.user) {
    await userStore.fetchProfile()
  }
})

const safeUser = computed(() => {
  return userStore.user || {}
})

const getInitial = (name) => {
  return name ? name.charAt(0).toUpperCase() : ''
}

const getAvatarUrl = () => {
  return getUserAvatar(safeUser.value.avatar, safeUser.value.username, 32)
}

const handleAvatarError = (event) => {
  // 如果头像加载失败，显示占位图
  event.target.src = generateAvatarPlaceholder(32, safeUser.value.username || 'U')
  event.target.onerror = null // 防止无限循环
}

const handleLogout = () => {
  userStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.header-nav {
  background: linear-gradient(135deg, var(--bg-primary) 0%, var(--bg-secondary) 100%);
  backdrop-filter: blur(10px);
  box-shadow: var(--shadow-lg);
  padding: 0 var(--spacing-lg);
  position: sticky;
  top: 0;
  z-index: 1000;
  border-bottom: 1px solid var(--border-color);
}

.nav-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
  height: 70px;
}

.logo-link {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  text-decoration: none;
}

.logo-image {
  height: 40px;
  width: auto;
  vertical-align: middle;
}

.logo h1 {
  margin: 0;
  font-size: 1.75rem;
  font-weight: 700;
  background: linear-gradient(135deg, var(--primary-color), var(--primary-light));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  transition: all var(--transition-base);
  display: inline-block;
  vertical-align: middle;
}

.logo:hover h1 {
  transform: scale(1.05);
}

.nav-menu {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.nav-link {
  text-decoration: none;
  color: var(--text-primary);
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
  font-weight: 500;
  position: relative;
}

.nav-link::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  width: 0;
  height: 2px;
  background: linear-gradient(90deg, var(--primary-color), var(--primary-light));
  transition: all var(--transition-base);
  transform: translateX(-50%);
}

.nav-link:hover {
  background-color: var(--bg-tertiary);
  color: var(--primary-color);
}

.nav-link:hover::after {
  width: 80%;
}

.nav-link.router-link-exact-active {
  color: var(--primary-hover);
  font-weight: 600;
}

.nav-link.router-link-exact-active::after {
  width: 80%;
}

.user-section {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.user-dropdown {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  cursor: pointer;
  padding: var(--spacing-xs) var(--spacing-sm);
  border-radius: var(--radius-lg);
  transition: all var(--transition-fast);
}

.user-dropdown:hover {
  background-color: var(--bg-tertiary);
}

.username {
  font-weight: 600;
  color: var(--text-primary);
}

.auth-buttons {
  display: flex;
  gap: var(--spacing-sm);
}

.btn-login,
.btn-register {
  padding: var(--spacing-sm) var(--spacing-lg);
  border-radius: var(--radius-md);
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  transition: all var(--transition-fast);
}

.btn-login {
  color: var(--primary-color);
  border: 1px solid var(--primary-color);
}

.btn-login:hover {
  background-color: var(--primary-lighter);
  transform: translateY(-1px);
  box-shadow: var(--shadow-sm);
}

.btn-register {
  background: linear-gradient(135deg, var(--primary-color), var(--primary-hover));
  color: white;
  border: none;
  box-shadow: var(--shadow-sm);
}

.btn-register:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-1px);
}

@media (max-width: 768px) {
  .nav-container {
    flex-direction: column;
    height: auto;
    padding: var(--spacing-md) 0;
  }
  
  .nav-menu {
    margin-top: var(--spacing-md);
    width: 100%;
    justify-content: space-between;
    flex-wrap: wrap;
  }
  
  .logo h1 {
    font-size: 1.5rem;
  }
}
</style>