<template>
  <div class="edit-novel-container" v-if="novelsStore.currentNovel">
    <el-card class="edit-novel-card">
      <template #header>
        <h2>编辑小说</h2>
      </template>
      
      <el-form 
        :model="form" 
        :rules="rules" 
        ref="novelFormRef"
        label-width="100px"
        @submit.prevent="handleSubmit"
      >
        <el-form-item label="小说标题" prop="title">
          <el-input 
            v-model="form.title" 
            placeholder="请输入小说标题"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="小说简介" prop="description">
          <el-input 
            v-model="form.description" 
            type="textarea" 
            :rows="4"
            placeholder="请输入小说简介"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="分类" prop="categoryId">
          <el-select 
            v-model="form.categoryId" 
            placeholder="请选择分类"
            style="width: 100%"
            :loading="categoriesStore.loading"
          >
            <el-option 
              v-for="category in categoriesStore.categories" 
              :key="category.categoryId || category.id"
              :label="category.name" 
              :value="category.categoryId || category.id" 
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="标签">
          <el-input 
            v-model="form.tags" 
            placeholder="请输入标签，多个标签用逗号分隔"
            maxlength="200"
          />
        </el-form-item>
        
        <el-form-item label="小说状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio label="draft">草稿</el-radio>
            <el-radio label="published">已发布</el-radio>
            <el-radio label="completed">已完成</el-radio>
            <el-radio label="on-hold">暂停</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item label="小说封面">
          <el-upload
            class="cover-uploader"
            action="#"
            :show-file-list="false"
            :on-change="handleCoverChange"
            :auto-upload="false"
            accept="image/*"
          >
            <img v-if="form.coverPreview || novelsStore.currentNovel.cover" :src="form.coverPreview || novelsStore.currentNovel.cover" class="cover" />
            <el-icon v-else class="cover-uploader-icon">
              <Plus />
            </el-icon>
          </el-upload>
        </el-form-item>
        
        <el-form-item>
          <el-button 
            type="primary" 
            @click="handleSubmit"
            :loading="loading"
            size="large"
          >
            保存更改
          </el-button>
          <el-button @click="$router.go(-1)" size="large">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
  <div v-else class="loading-container">
    <el-empty description="小说不存在或加载中..." v-if="!novelsStore.loading" />
    <el-skeleton v-else :rows="6" animated />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { useNovelsStore } from '@/stores/novels'
import { useCategoriesStore } from '@/stores/categories'

const route = useRoute()
const router = useRouter()
const novelsStore = useNovelsStore()
const categoriesStore = useCategoriesStore()

const form = reactive({
  title: '',
  description: '',
  categoryId: '',
  tags: '',
  status: 'ongoing',
  coverPreview: '',
  coverFile: null
})

const rules = {
  title: [
    { required: true, message: '请输入小说标题', trigger: 'blur' },
    { min: 2, max: 100, message: '标题长度应在2到100个字符之间', trigger: 'blur' }
  ],
  description: [
    { required: true, message: '请输入小说简介', trigger: 'blur' },
    { max: 500, message: '简介不能超过500个字符', trigger: 'blur' }
  ],
  categoryId: [
    { required: true, message: '请选择分类', trigger: 'change' }
  ],
  status: [
    { required: true, message: '请选择小说状态', trigger: 'change' }
  ]
}

const loading = ref(false)
const novelFormRef = ref()

onMounted(async () => {
  await Promise.all([
    categoriesStore.fetchCategories(),
    novelsStore.fetchNovelById(route.params.id)
  ])
  if (novelsStore.currentNovel) {
    // 初始化表单数据
    form.title = novelsStore.currentNovel.title
    form.description = novelsStore.currentNovel.description
    form.categoryId = novelsStore.currentNovel.categoryId || novelsStore.currentNovel.category?.categoryId || novelsStore.currentNovel.category
    // 处理标签：如果是数组，转换为字符串
    if (Array.isArray(novelsStore.currentNovel.tags)) {
      form.tags = novelsStore.currentNovel.tags.map(t => typeof t === 'string' ? t : t.name || t).join(',')
    } else {
      form.tags = novelsStore.currentNovel.tags || ''
    }
    form.status = novelsStore.currentNovel.status
  }
})

const handleCoverChange = (file) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    form.coverPreview = e.target.result
    form.coverFile = file.raw
  }
  reader.readAsDataURL(file.raw)
}

const handleSubmit = async () => {
  if (!novelFormRef.value) return
  
  const validate = await novelFormRef.value.validate().catch(() => false)
  if (!validate) return
  
  loading.value = true
  
  const formData = new FormData()
  formData.append('title', form.title)
  formData.append('description', form.description)
  formData.append('categoryId', form.categoryId)
  // 处理标签：如果是字符串，转换为数组格式
  if (form.tags) {
    const tagsArray = Array.isArray(form.tags) ? form.tags : form.tags.split(',').map(t => t.trim()).filter(t => t)
    formData.append('tags', JSON.stringify(tagsArray))
  }
  formData.append('status', form.status)
  
  if (form.coverFile) {
    formData.append('coverImage', form.coverFile)
  }
  
  const result = await novelsStore.updateNovel(route.params.id, formData)
  
  if (result.success) {
    ElMessage.success('小说更新成功！')
    router.push(`/novels/${route.params.id}`)
  } else {
    ElMessage.error(result.error)
  }
  
  loading.value = false
}
</script>

<style scoped>
.edit-novel-container {
  max-width: 800px;
  margin: 20px auto;
}

.edit-novel-card {
  padding: 20px;
}

.edit-novel-card h2 {
  margin: 0;
  color: #333;
}

.cover-uploader {
  width: 200px;
  height: 267px;
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
}

.cover-uploader:hover {
  border-color: #409eff;
}

.cover-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 200px;
  height: 267px;
  text-align: center;
  display: flex;
  justify-content: center;
  align-items: center;
}

.cover {
  width: 200px;
  height: 267px;
  display: block;
  object-fit: cover;
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}
</style>