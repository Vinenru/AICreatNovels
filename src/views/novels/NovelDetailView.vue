<template>
  <div class="novel-detail-container" v-if="novelsStore.currentNovel">
    <el-card class="novel-detail-card">
      <div class="novel-header">
        <div class="cover-section">
          <el-image
            :src="getCoverUrl()"
            fit="cover"
            class="novel-cover"
            :preview-src-list="[getCoverUrl()]"
            :preview-teleported="true"
            @error="handleImageError"
          >
            <template #error>
              <div class="image-slot">
                <el-icon><Picture /></el-icon>
                <span>加载失败</span>
              </div>
            </template>
          </el-image>
          
          <div class="cover-actions" v-if="userStore.isAuthenticated">
            <el-upload
              class="cover-upload"
              action="#"
              :show-file-list="false"
              :on-change="handleCoverUpdate"
              :auto-upload="false"
              accept="image/*"
            >
              <el-button type="primary" class="scw" size="small">更换封面</el-button>
            </el-upload>
          </div>
        </div>
        
        <div class="info-section">
          <h1>{{ novelsStore.currentNovel?.title || '加载中...' }}</h1>
          <div class="novel-meta">
            <p><strong>作者：</strong>{{ novelsStore.currentNovel?.author?.username || novelsStore.currentNovel?.author || '未知' }}</p>
            <p><strong>分类：</strong>{{ novelsStore.currentNovel?.category?.name || novelsStore.currentNovel?.category || '未分类' }}</p>
            <p><strong>标签：</strong>
              <el-tag
                v-for="tag in (Array.isArray(novelsStore.currentNovel?.tags) ? novelsStore.currentNovel.tags : (novelsStore.currentNovel?.tags || '').split(',').filter(t => t.trim()))"
                :key="tag"
                size="small"
                style="margin-right: 5px;"
              >
                {{ typeof tag === 'string' ? tag.trim() : (tag.name || tag) }}
              </el-tag>
            </p>
            <p><strong>状态：</strong>
              <el-tag
                :type="getStatusType(novelsStore.currentNovel?.status)"
              >
                {{ getStatusText(novelsStore.currentNovel?.status) }}
              </el-tag>
            </p>
            <p><strong>章节数：</strong>{{ chaptersStore.chapters.length || novelsStore.currentNovel?.chapterCount || 0 }}</p>
            <p><strong>阅读数：</strong>{{ novelsStore.currentNovel?.viewCount || 0 }}</p>
            <p><strong>点赞数：</strong>{{ novelsStore.currentNovel?.likeCount || 0 }}</p>
          </div>

          <div class="stats-section">
            <p><strong>创建时间：</strong>{{ formatDate(novelsStore.currentNovel?.createdAt) }}</p>
            <p><strong>更新时间：</strong>{{ formatDate(novelsStore.currentNovel?.updatedAt) }}</p>
          </div>
          
          <div class="action-buttons" v-if="userStore.isAuthenticated">
            <el-button 
              type="primary" 
              class="scw"
              @click="$router.push(`/novels/${novelsStore.currentNovel.novelId || novelsStore.currentNovel.id}/edit`)"
            >
              编辑小说
            </el-button>
            <el-button 
              type="danger" 
              @click="handleDelete"
            >
              删除小说
            </el-button>
          </div>
        </div>
      </div>
      
      <div class="novel-description">
        <h3>小说简介</h3>
        <p>{{ novelsStore.currentNovel.description }}</p>
      </div>
    </el-card>

    <!-- 章节列表 -->
    <el-card class="chapters-card" v-if="novelsStore.currentNovel">
      <template #header>
        <div class="chapters-header">
          <h3>章节列表</h3>
          <el-button 
            v-if="userStore.isAuthenticated && isAuthor" 
            type="primary" 
            class="scw"
            @click="$router.push(`/novels/${route.params.id}/chapters/create`)"
          >
            添加章节
          </el-button>
        </div>
      </template>
      
      <el-table 
        :data="chaptersStore.chapters" 
        v-loading="chaptersStore.loading"
        style="width: 100%"
        @row-click="handleChapterClick"
      >
        <el-table-column prop="chapterNumber" label="序号" width="80" />
        <el-table-column prop="title" label="章节标题" min-width="200" />
        <el-table-column prop="wordCount" label="字数" width="100" />
        <el-table-column prop="viewCount" label="阅读数" width="100" />
        <el-table-column prop="createdAt" label="发布时间" width="150">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" v-if="userStore.isAuthenticated && isAuthor">
          <template #default="{ row }">
            <el-button size="small" @click.stop="handleEditChapter(row)">编辑</el-button>
            <el-button size="small" type="danger" @click.stop="handleDeleteChapter(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <el-pagination
        v-if="chaptersStore.pagination"
        v-model:current-page="chapterPage"
        v-model:page-size="chapterPageSize"
        :total="chaptersStore.pagination.totalItems"
        layout="total, prev, pager, next"
        @current-change="fetchChapters"
        @size-change="fetchChapters"
        style="margin-top: 20px; justify-content: center;"
      />
    </el-card>




  </div>
  <div v-else class="loading-container">
    <el-empty description="小说不存在或加载中..." v-if="!novelsStore.loading" />
    <el-skeleton v-else :rows="6" animated />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import { Picture } from '@element-plus/icons-vue'
import { useNovelsStore } from '@/stores/novels'
import { useUserStore } from '@/stores/user'
import { useChaptersStore } from '@/stores/chapters'

import { getNovelCover, handleImageError as handleImageErrorUtil } from '@/utils/placeholder'

const route = useRoute()
const router = useRouter()
const novelsStore = useNovelsStore()
const userStore = useUserStore()
const chaptersStore = useChaptersStore()


const chapterPage = ref(1)
const chapterPageSize = ref(20)


const isAuthor = computed(() => {
  if (!novelsStore.currentNovel || !userStore.user) return false
  return novelsStore.currentNovel.authorId === userStore.user.userId || 
         novelsStore.currentNovel.author?.userId === userStore.user.userId
})

onMounted(async () => {
  await Promise.all([
    novelsStore.fetchNovelById(route.params.id),
    fetchChapters()
  ])
})

const fetchChapters = async () => {
  const result = await chaptersStore.fetchChaptersByNovelId(route.params.id, {
    page: chapterPage.value,
    limit: chapterPageSize.value
  })
  if (result.success && result.pagination) {
    chaptersStore.pagination = result.pagination
  }
}

const handleChapterClick = (row) => {
  router.push(`/novels/${route.params.id}/chapters/${row.chapterId || row.id}`)
}

const handleEditChapter = (chapter) => {
  router.push(`/novels/${route.params.id}/chapters/${chapter.chapterId || chapter.id}/edit`)
}

const handleDeleteChapter = async (chapter) => {
  try {
    await ElMessageBox.confirm('确定要删除这个章节吗？', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const result = await chaptersStore.deleteChapter(chapter.chapterId || chapter.id)
    if (result.success) {
      ElMessage.success('章节删除成功！')
      fetchChapters()
    } else {
      ElMessage.error(result.error)
    }
  } catch (error) {
    // User cancelled
  }
}

const handleDelete = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这本小说吗？此操作不可撤销。',
      '警告',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const result = await novelsStore.deleteNovel(route.params.id)
    
    if (result.success) {
      ElMessage.success('小说删除成功！')
      router.push('/novels')
    } else {
      ElMessage.error(result.error)
    }
  } catch (error) {
    // User cancelled the operation
  }
}

const handleCoverUpdate = async (file) => {
  const formData = new FormData()
  formData.append('coverImage', file.raw)
  
  const result = await novelsStore.updateCover(route.params.id, formData)
  
  if (result.success) {
    ElMessage.success('封面更新成功！')
    // 重新获取小说信息以更新封面
    await novelsStore.fetchNovelById(route.params.id)
  } else {
    ElMessage.error(result.error)
  }
}

const getStatusType = (status) => {
  const statusMap = {
    'draft': 'info',
    'published': 'success',
    'completed': 'success',
    'on-hold': 'warning'
  }
  return statusMap[status] || 'info'
}

const getStatusText = (status) => {
  const statusMap = {
    'draft': '草稿',
    'published': '已发布',
    'completed': '已完成',
    'on-hold': '暂停'
  }
  return statusMap[status] || status || '未知'
}

const formatDate = (dateString) => {
  if (!dateString) return '未知时间'
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return '无效时间'
  return date.toLocaleString('zh-CN')
}

const getCoverUrl = () => {
  if (!novelsStore.currentNovel) return getNovelCover('', '', 220, 293)
  return getNovelCover(
    novelsStore.currentNovel.coverImage,
    novelsStore.currentNovel.cover,
    220,
    293
  )
}

const handleImageError = (event) => {
  handleImageErrorUtil(event, 220, 293)
}
</script>

<style scoped>
.novel-detail-container .scw,
.novel-detail-container .scw * {
  color: white !important;
}

.novel-detail-container {
  max-width: 1200px;
  margin: var(--spacing-xl) auto;
}

.novel-detail-card {
  padding: var(--spacing-xl);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-lg);
}

.novel-header {
  display: flex;
  gap: var(--spacing-xl);
  margin-bottom: var(--spacing-xl);
  padding-bottom: var(--spacing-xl);
  border-bottom: 2px solid var(--border-color);
}

.cover-section {
  flex-shrink: 0;
}

.novel-cover {
  width: 220px;
  height: 293px;
  border-radius: var(--radius-lg);
  object-fit: cover;
  box-shadow: var(--shadow-lg);
  transition: transform var(--transition-base);
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.novel-cover:hover {
  transform: scale(1.02);
}

.image-slot {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-size: 24px;
  gap: 8px;
}

.image-slot span {
  font-size: 14px;
  opacity: 0.9;
}

.cover-actions {
  margin-top: var(--spacing-md);
  text-align: center;
}

.info-section {
  flex: 1;
}

.info-section h1 {
  margin: 0 0 var(--spacing-md) 0;
  color: var(--text-primary);
  font-size: 2.2em;
  font-weight: 700;
  line-height: 1.2;
  background: linear-gradient(135deg, var(--text-primary), var(--text-secondary));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.novel-meta {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.novel-meta p {
  margin: 0;
  color: var(--text-secondary);
  font-size: 1em;
  line-height: 1.6;
}

.novel-meta strong {
  color: var(--text-primary);
  font-weight: 600;
  margin-right: var(--spacing-xs);
}

.novel-meta :deep(.el-tag) {
  margin-right: var(--spacing-xs);
  margin-top: var(--spacing-xs);
}

.stats-section {
  margin: var(--spacing-lg) 0;
  padding-top: var(--spacing-lg);
  border-top: 1px solid var(--border-color);
}

.stats-section p {
  margin: var(--spacing-xs) 0;
  color: var(--text-secondary);
  font-size: 0.95em;
}

.action-buttons {
  margin-top: var(--spacing-lg);
  display: flex;
  gap: var(--spacing-md);
  flex-wrap: wrap;
}

.novel-description {
  padding-top: var(--spacing-xl);
  border-top: 2px solid var(--border-color);
}

.novel-description h3 {
  margin-bottom: var(--spacing-md);
  color: var(--text-primary);
  font-size: 1.5em;
  font-weight: 600;
  position: relative;
  padding-bottom: var(--spacing-sm);
}

.novel-description h3::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 60px;
  height: 3px;
  background: linear-gradient(90deg, var(--primary-color), var(--primary-light));
  border-radius: 2px;
}

.novel-description p {
  line-height: 1.8;
  color: var(--text-secondary);
  white-space: pre-line;
  font-size: 1.05em;
  padding: var(--spacing-md);
  background: var(--bg-secondary);
  border-radius: var(--radius-md);
  border-left: 4px solid var(--primary-color);
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
  padding: var(--spacing-2xl);
}

@media (max-width: 768px) {
  .novel-header {
    flex-direction: column;
    gap: var(--spacing-lg);
  }
  
  .novel-cover {
    width: 180px;
    height: 240px;
    margin: 0 auto;
  }
  
  .info-section h1 {
    font-size: 1.8em;
    text-align: center;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .action-buttons .el-button {
    width: 100%;
  }
}

.chapters-card {
    margin-top: var(--spacing-xl);
  }

  .chapters-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .chapters-header h3 {
    margin: 0;
  }
</style>