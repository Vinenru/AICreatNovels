<template>
  <div class="profile-container">
    <el-card class="profile-card">
      <template #header>
        <h2>个人资料</h2>
      </template>
      
      <el-form 
        :model="form" 
        :rules="rules" 
        ref="profileFormRef"
        label-width="100px"
        @submit.prevent="handleSubmit"
      >
        <el-form-item label="头像">
          <el-upload
            class="avatar-uploader"
            action="#"
            :show-file-list="false"
            :on-change="handleAvatarChange"
            :auto-upload="false"
            accept="image/*"
          >
            <img 
              v-if="form.avatar" 
              :src="getAvatarUrl()" 
              class="avatar" 
              @error="handleAvatarError"
            />
            <el-icon v-else class="avatar-uploader-icon">
              <Plus />
            </el-icon>
          </el-upload>
          <div class="avatar-tip">点击上传头像，支持 JPG、PNG 格式</div>
        </el-form-item>
        
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" maxlength="20" />
        </el-form-item>
        
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" type="email" disabled />
        </el-form-item>
        
        <el-form-item label="个人简介" prop="bio">
          <el-input 
            v-model="form.bio" 
            type="textarea" 
            :rows="4"
            maxlength="200"
            show-word-limit
            placeholder="介绍一下自己..."
          />
        </el-form-item>
        
        <el-form-item>
          <el-button 
            type="primary" 
            @click="handleSubmit"
            :loading="loading"
            class="scw"
          >
            保存更改
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { useRouter } from 'vue-router'
import { getUserAvatar, generateAvatarPlaceholder } from '@/utils/placeholder'

const userStore = useUserStore()
const router = useRouter()

const form = reactive({
  username: '',
  email: '',
  bio: '',
  avatar: ''
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度应在3到20个字符之间', trigger: 'blur' }
  ],
  bio: [
    { max: 200, message: '个人简介不能超过200个字符', trigger: 'blur' }
  ]
}

const loading = ref(false)
const profileFormRef = ref()
let uploadedFile = null
let avatarPreview = null // 用于存储预览的头像（base64或URL）

onMounted(async () => {
  await loadUserProfile()
})

const loadUserProfile = async () => {
  try {
    // 检查用户是否已认证
    if (!userStore.isAuthenticated) {
      ElMessage.warning('请先登录')
      router.push('/login')
      return
    }

    // 如果用户信息不存在，先获取用户信息
    if (!userStore.user) {
      const result = await userStore.fetchProfile()
      if (!result.success) {
        ElMessage.error(result.error || '获取用户信息失败')
        // 如果获取失败，可能需要返回到首页或其他页面
        return
      }
    }

    // 安全地设置表单数据
    if (userStore.user) {
      form.username = userStore.user.username || ''
      form.email = userStore.user.email || ''
      form.bio = userStore.user.bio || ''
      // 保存原始头像路径，用于显示
      form.avatar = userStore.user.avatar || ''
      avatarPreview = null // 重置预览
    }
  } catch (error) {
    console.error('加载用户资料失败:', error)
    ElMessage.error('加载用户资料失败: ' + (error.message || '未知错误'))
  }
}

const handleAvatarChange = (file) => {
  // 验证文件类型
  const isImage = file.raw.type.startsWith('image/')
  if (!isImage) {
    ElMessage.error('请上传图片文件')
    return
  }
  
  // 验证文件大小（限制为 2MB）
  const isLt2M = file.raw.size / 1024 / 1024 < 2
  if (!isLt2M) {
    ElMessage.error('头像图片大小不能超过 2MB')
    return
  }
  
  const reader = new FileReader()
  reader.onload = (e) => {
    // 保存预览图片（base64）
    avatarPreview = e.target.result
    uploadedFile = file.raw
  }
  reader.onerror = () => {
    ElMessage.error('图片读取失败，请重试')
  }
  reader.readAsDataURL(file.raw)
}

const getAvatarUrl = () => {
  // 如果有预览图片（用户刚选择的），优先显示预览
  if (avatarPreview) {
    return avatarPreview
  }
  // 否则显示用户头像或占位图
  return getUserAvatar(form.avatar, form.username, 100)
}

const handleAvatarError = (event) => {
  // 如果头像加载失败，显示占位图
  event.target.src = generateAvatarPlaceholder(100, form.username || 'U')
  event.target.onerror = null // 防止无限循环
}

const handleSubmit = async () => {
  if (!profileFormRef.value) return
  
  const validate = await profileFormRef.value.validate().catch(() => false)
  if (!validate) return
  
  loading.value = true
  
  const formData = new FormData()
  formData.append('username', form.username)
  formData.append('bio', form.bio)
  
  if (uploadedFile) {
    formData.append('avatar', uploadedFile)
  }
  
  const result = await userStore.updateProfile(formData)
  
  if (result.success) {
    ElMessage.success('个人资料更新成功！')
    // 重新获取用户信息以更新头像显示
    await userStore.fetchProfile()
    // 更新表单中的头像路径
    if (userStore.user && userStore.user.avatar) {
      form.avatar = userStore.user.avatar
      avatarPreview = null // 清除预览，使用服务器返回的新路径
    }
  } else {
    ElMessage.error(result.error)
  }
  
  loading.value = false
}
</script>

<style scoped>
.profile-container .scw,
.profile-container .scw * {
  color: white !important;
}
.profile-container {
  max-width: 800px;
  margin: 20px auto;
}

.profile-card {
  padding: 20px;
}

.profile-card h2 {
  margin: 0;
  color: #333;
}

.avatar-uploader {
  width: 100px;
  height: 100px;
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
}

.avatar-uploader:hover {
  border-color: #409eff;
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 100px;
  height: 100px;
  text-align: center;
  display: flex;
  justify-content: center;
  align-items: center;
}

.avatar {
  width: 100px;
  height: 100px;
  display: block;
  object-fit: cover;
  border-radius: 6px;
}

.avatar-tip {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
  line-height: 1.5;
}
</style>
