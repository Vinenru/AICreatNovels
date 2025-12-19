<template>
  <div class="auth-container">
    <div class="auth-flip-card" :class="{ 'is-flipped': isFlipped }">
      <!-- 登录表单 (正面) -->
      <div class="auth-card front">
        <h2>用户登录</h2>
        <el-form 
          :model="loginForm" 
          :rules="loginRules" 
          ref="loginFormRef"
          label-position="top"
          @submit.prevent="handleLogin"
        >
          <el-form-item label="邮箱" prop="email">
            <el-input 
              v-model="loginForm.email" 
              type="email" 
              placeholder="请输入邮箱地址"
              size="large"
            />
          </el-form-item>
          
          <el-form-item label="密码" prop="password">
            <el-input 
              v-model="loginForm.password" 
              type="password" 
              placeholder="请输入密码"
              size="large"
              show-password
            />
          </el-form-item>
          
          <el-form-item>
            <el-button 
              type="primary" 
              size="large" 
              @click="handleLogin"
              :loading="loginLoading"
              class="auth-btn"
            >
              登录
            </el-button>
          </el-form-item>
        </el-form>
        
        <div class="auth-footer">
          <p>还没有账户？ <a href="#" @click.prevent="flipCard">立即注册</a></p>
        </div>
      </div>
      
      <!-- 注册表单 (背面) -->
      <div class="auth-card back">
        <h2>用户注册</h2>
        <el-form 
          :model="registerForm" 
          :rules="registerRules" 
          ref="registerFormRef"
          label-position="top"
          @submit.prevent="handleRegister"
        >
          <el-form-item label="用户名" prop="username">
            <el-input 
              v-model="registerForm.username" 
              placeholder="请输入用户名"
              size="large"
            />
          </el-form-item>
          
          <el-form-item label="邮箱" prop="email">
            <el-input 
              v-model="registerForm.email" 
              type="email" 
              placeholder="请输入邮箱地址"
              size="large"
            />
          </el-form-item>
          
          <el-form-item label="密码" prop="password">
            <el-input 
              v-model="registerForm.password" 
              type="password" 
              placeholder="请输入密码"
              size="large"
              show-password
            />
          </el-form-item>
          
          <el-form-item label="确认密码" prop="confirmPassword">
            <el-input 
              v-model="registerForm.confirmPassword" 
              type="password" 
              placeholder="请再次输入密码"
              size="large"
              show-password
            />
          </el-form-item>
          
          <el-form-item>
            <el-button 
              type="primary" 
              size="large" 
              @click="handleRegister"
              :loading="registerLoading"
              class="auth-btn"
            >
              注册
            </el-button>
          </el-form-item>
        </el-form>
        
        <div class="auth-footer">
          <p>已有账户？ <a href="#" @click.prevent="flipCard">立即登录</a></p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

// 翻转状态
const isFlipped = ref(false)

// 监听路由变化，自动显示正确的表单
watch(() => route.path, (newPath) => {
  isFlipped.value = newPath === '/register'
}, { immediate: true })

// 翻转卡片方法
const flipCard = () => {
  isFlipped.value = !isFlipped.value
}

// 登录表单
const loginForm = reactive({
  email: '',
  password: ''
})

const loginRules = {
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ]
}

const loginLoading = ref(false)
const loginFormRef = ref()

const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  const validate = await loginFormRef.value.validate().catch(() => false)
  if (!validate) return
  
  loginLoading.value = true
  
  const result = await userStore.login(loginForm)
  
  if (result.success) {
    ElMessage.success('登录成功！')
    // 如果有重定向参数，跳转到目标页面，否则跳转到首页
    const redirect = route.query.redirect || '/'
    router.push(redirect)
  } else {
    ElMessage.error(result.error)
  }
  
  loginLoading.value = false
}

// 注册表单
const registerForm = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: ''
})

const registerRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度应在3到20个字符之间', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { 
      validator: (rule, value, callback) => {
        if (value !== registerForm.password) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      }, 
      trigger: 'blur' 
    }
  ]
}

const registerLoading = ref(false)
const registerFormRef = ref()

const handleRegister = async () => {
  if (!registerFormRef.value) return
  
  const validate = await registerFormRef.value.validate().catch(() => false)
  if (!validate) return
  
  registerLoading.value = true
  
  const registerData = {
    username: registerForm.username,
    email: registerForm.email,
    password: registerForm.password
  }
  
  const result = await userStore.register(registerData)
  
  if (result.success) {
    ElMessage.success('注册成功！')
    // 注册成功后翻转回登录页面
    flipCard()
    // 清空登录表单的邮箱字段，填充注册的邮箱
    loginForm.email = registerForm.email
  } else {
    ElMessage.error(result.error)
  }
  
  registerLoading.value = false
}
</script>

<style scoped>
.auth-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: calc(100vh - 140px);
  max-height: calc(100vh - 140px);
  padding: var(--spacing-xl);
  background: linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-tertiary) 100%);
  perspective: 1000px; /* 3D 透视效果 */
  overflow: hidden;
}

.auth-flip-card {
  width: 100%;
  max-width: 500px;
  height: 650px; /* 使用固定高度，与最大卡片高度一致 */
  overflow: hidden;
  position: relative;
  margin: 0 auto; /* 确保卡片居中 */
  transform-style: preserve-3d;
  transition: transform 0.6s;
}

.auth-card {
  position: absolute;
  width: 100%;
  height: 100%;
  padding: var(--spacing-2xl);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-xl);
  background: var(--bg-primary);
  overflow: hidden;
  backface-visibility: hidden;
  box-sizing: border-box;
  transition: transform 0.6s;
}

/* 正面（登录表单） */
.auth-card.front {
  z-index: 2;
  transform: rotateY(0deg);
}

/* 背面（注册表单） */
.auth-card.back {
  z-index: 1;
  transform: rotateY(180deg);
}

/* 翻转状态控制显示隐藏 */
.auth-flip-card.is-flipped .auth-card.front {
  transform: rotateY(180deg);
  z-index: 1;
}

.auth-flip-card.is-flipped .auth-card.back {
  transform: rotateY(0deg);
  z-index: 2;
}

.auth-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, var(--primary-color), var(--primary-light), var(--primary-color));
  background-size: 200% 100%;
  animation: gradient-shift 3s ease infinite;
}

@keyframes gradient-shift {
  0%, 100% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
}

.auth-card h2 {
  text-align: center;
  margin-bottom: var(--spacing-xl);
  color: var(--text-primary);
  font-size: 2em;
  font-weight: 700;
  background: linear-gradient(135deg, var(--primary-color), var(--primary-light));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

:deep(.el-form-item__label) {
  color: var(--text-primary);
  font-weight: 500;
}

:deep(.el-input__wrapper) {
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
}

:deep(.el-input__wrapper:hover) {
  box-shadow: var(--shadow-sm);
}

:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 2px var(--primary-lighter);
}

.auth-btn {
  width: 100%;
  height: 44px;
  font-size: 16px;
  font-weight: 600;
  border-radius: var(--radius-md);
  margin-top: var(--spacing-md);
}

.auth-footer {
  text-align: center;
  margin-top: var(--spacing-xl);
  padding-top: var(--spacing-lg);
  border-top: 1px solid var(--border-color);
}

.auth-footer p {
  margin: 0;
  color: var(--text-secondary);
}

.auth-footer a {
  color: var(--primary-color);
  text-decoration: none;
  font-weight: 500;
  transition: all var(--transition-fast);
  position: relative;
  cursor: pointer;
}

.auth-footer a::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 0;
  height: 2px;
  background: var(--primary-color);
  transition: width var(--transition-base);
}

.auth-footer a:hover {
  color: var(--primary-hover);
}

.auth-footer a:hover::after {
  width: 100%;
}
</style>