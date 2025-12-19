import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'
import TokenManager from '@/utils/TokenManager'

const routes = [
  {
    path: '/',
    name: 'Galaxy',
    component: () => import('@/views/GalaxyView.vue')
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('@/views/HomeView.vue')
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/AuthView.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/auth/AuthView.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('@/views/user/ProfileView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/novels',
    name: 'Novels',
    component: () => import('@/views/novels/NovelsListView.vue')
  },
  {
    path: '/create',
    name: 'CreateNovelRedirect',
    redirect: '/novels/create',
    meta: { requiresAuth: true }
  },
  {
    path: '/novels/create',
    name: 'CreateNovel',
    component: () => import('@/views/novels/CreateNovelView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/novels/:id/edit',
    name: 'EditNovel',
    component: () => import('@/views/novels/EditNovelView.vue'),
    props: true,
    meta: { requiresAuth: true }
  },
  {
    path: '/novels/:id',
    name: 'NovelDetail',
    component: () => import('@/views/novels/NovelDetailView.vue'),
    props: true
  },
  {
    path: '/novels/:novelId/chapters/:chapterId',
    name: 'ChapterView',
    component: () => import('@/views/novels/ChapterView.vue'),
    props: true
  },
  {
    path: '/novels/:novelId/chapters/:chapterId/edit',
    name: 'ChapterEdit',
    component: () => import('@/views/novels/ChapterEditView.vue'),
    props: true,
    meta: { requiresAuth: true }
  },
  {
    path: '/novels/:novelId/chapters/create',
    name: 'ChapterCreate',
    component: () => import('@/views/novels/ChapterEditView.vue'),
    props: true,
    meta: { requiresAuth: true }
  },
  {
    path: '/ai-assistant',
    name: 'AIAssistant',
    component: () => import('@/views/ai/AIAssistantView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/test-chapter-create',
    name: 'TestChapterCreate',
    component: () => import('@/views/TestChapterCreate.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/debug',
    name: 'Debug',
    component: () => import('@/views/DebugView.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/auth-debug',
    name: 'AuthDebug',
    component: () => import('@/views/AuthDebugView.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFoundView.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Global route guard
router.beforeEach(async (to, from, next) => {
  const userStore = useUserStore()

  // Check if route requires authentication
  if (to.meta.requiresAuth) {
    // Check if we have any token at all
    const token = TokenManager.getToken()
    
    if (!token) {
      // No token found, redirect to login
      console.log('No token found, redirecting to login')
      next({ name: 'Login', query: { redirect: to.fullPath } })
      return
    }

    // 验证token格式和有效性
    const isValid = TokenManager.isValidToken(token)
    
    // 初始化认证状态（如果还没有初始化）
    if (!userStore.isAuthenticated) {
      const initialized = userStore.initializeAuth()
      // 如果token有效，initializeAuth会设置isAuthenticated为true
      if (initialized && userStore.isAuthenticated) {
        console.log('Auth initialized successfully, allowing access')
        next()
        return
      }
    } else {
      // 已经认证，检查token是否仍然有效
      if (isValid) {
        console.log('User already authenticated, allowing access')
        next()
        return
      }
      // Token已过期，需要刷新
      console.log('Token expired, attempting refresh')
    }

    // 如果token无效，尝试刷新
    if (!isValid) {
      const refreshToken = localStorage.getItem('refreshToken')
      if (refreshToken) {
        try {
          console.log('Attempting to refresh token...')
          const refreshResult = await userStore.refreshToken()
          if (refreshResult && refreshResult.success) {
            // Token refreshed successfully, continue to the route
            console.log('Token refreshed successfully, allowing access')
            next()
            return
          }
        } catch (error) {
          console.error('Token refresh failed during route guard:', error)
        }
      }
      // 刷新失败或没有refreshToken，跳转到登录页
      console.log('Token refresh failed, redirecting to login')
      userStore.logout()
      next({ name: 'Login', query: { redirect: to.fullPath } })
      return
    }

    // Token有效但未认证，可能是store状态问题，允许通过（让API调用时处理认证）
    // 这样可以避免因为store状态问题导致无法访问页面
    console.log('Token valid but not authenticated in store, allowing access (API will handle auth)')
    next()
    return
  }

  // Check if route requires guest (not logged in)
  if (to.meta.requiresGuest && userStore.isAuthenticated) {
    next({ name: 'Home' })
    return
  }

  // If user is authenticated and visiting login/register, redirect to home
  if ((to.name === 'Login' || to.name === 'Register') && userStore.isAuthenticated) {
    next({ name: 'Home' })
    return
  }

  // For all other routes, continue normally
  next()
})

export default router
