<template>
  <div class="chapter-edit-container">
    <el-card class="chapter-edit-card">
      <template #header>
        <h2>{{ route.params.chapterId ? '编辑章节' : '创建章节' }}</h2>
      </template>
      
      <el-form 
        :model="form" 
        :rules="rules" 
        ref="chapterFormRef"
        label-width="100px"
        @submit.prevent="handleSubmit"
      >
        <el-form-item label="章节序号" prop="chapterNumber">
          <el-input-number 
            v-model="form.chapterNumber" 
            :min="1"
            :disabled="!!route.params.chapterId"
          />
        </el-form-item>
        
        <el-form-item label="章节标题" prop="title">
          <el-input 
            v-model="form.title" 
            placeholder="请输入章节标题"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="章节内容" prop="content">
          <el-input 
            v-model="form.content" 
            type="textarea" 
            :rows="20"
            placeholder="请输入章节内容..."
            maxlength="50000"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="发布状态" prop="isPublished">
          <el-switch v-model="form.isPublished" />
        </el-form-item>
        
        <el-form-item>
          <el-button 
            type="primary" 
            @click="handleSubmit"
            :loading="loading"
            size="large"
            class="scw"
          >
            {{ route.params.chapterId ? '保存更改' : '创建章节' }}
          </el-button>
          <el-button @click="goBack" size="large">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useChaptersStore } from '@/stores/chapters'

const route = useRoute()
const router = useRouter()
const chaptersStore = useChaptersStore()

const form = reactive({
  chapterNumber: 1,
  title: '',
  content: '',
  isPublished: true
})

const rules = {
  chapterNumber: [
    { required: true, message: '请输入章节序号', trigger: 'blur' },
    { type: 'number', min: 1, message: '章节序号必须大于0', trigger: 'blur' }
  ],
  title: [
    { required: true, message: '请输入章节标题', trigger: 'blur' },
    { min: 1, max: 200, message: '标题长度应在1到200个字符之间', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入章节内容', trigger: 'blur' },
    { min: 1, message: '章节内容不能为空', trigger: 'blur' }
  ]
}

const loading = ref(false)
const chapterFormRef = ref()

onMounted(async () => {
  console.log('Route params:', route.params)
  if (route.params.chapterId) {
    await loadChapter()
  } else {
    // 获取当前小说的章节数量，设置默认章节序号
    console.log('Fetching chapters for novelId:', route.params.novelId)
    const result = await chaptersStore.fetchChaptersByNovelId(route.params.novelId, { limit: 100 })
    if (result.success) {
      const chapters = result.data || chaptersStore.chapters || []
      form.chapterNumber = chapters.length > 0 ? Math.max(...chapters.map(c => c.chapterNumber || 0)) + 1 : 1
    }
  }
})

const loadChapter = async () => {
  const result = await chaptersStore.fetchChapterById(route.params.chapterId)
  if (result.success && chaptersStore.currentChapter) {
    form.chapterNumber = chaptersStore.currentChapter.chapterNumber
    form.title = chaptersStore.currentChapter.title
    form.content = chaptersStore.currentChapter.content
    form.isPublished = chaptersStore.currentChapter.isPublished !== false
  }
}

const handleSubmit = async () => {
  if (!chapterFormRef.value) return
  
  const validate = await chapterFormRef.value.validate().catch(() => false)
  if (!validate) return
  
  loading.value = true
  
  try {
    if (route.params.chapterId) {
      // 更新章节
      const result = await chaptersStore.updateChapter(route.params.chapterId, {
        title: form.title,
        content: form.content,
        isPublished: form.isPublished
      })
      
      if (result.success) {
        ElMessage.success('章节更新成功！')
        goBack()
      } else {
        ElMessage.error(result.error)
      }
    } else {
          // 创建章节
          const result = await chaptersStore.createChapter(route.params.novelId, {
            title: form.title,
            content: form.content,
            chapterNumber: form.chapterNumber,
            isPublished: form.isPublished
          })
          
          if (result.success) {
            ElMessage.success('章节创建成功！')
            goBack()
          } else {
            ElMessage.error(result.error)
          }
    }
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.push(`/novels/${route.params.novelId}`)
}
</script>

<style scoped>
.chapter-edit-card .scw,
.chapter-edit-card .scw * {
  color: white !important;
}

.chapter-edit-container {
  max-width: 1000px;
  margin: 20px auto;
}

.chapter-edit-card {
  padding: 20px;
}

.chapter-edit-card h2 {
  margin: 0;
  color: #333;
}
</style>

