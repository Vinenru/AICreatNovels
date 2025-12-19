<template>
  <div class="chapter-view-container" v-if="chaptersStore.currentChapter">
    <el-card class="chapter-card">
      <div class="chapter-header">
        <div class="chapter-nav">
          <el-button @click="goBack">返回小说</el-button>
          <el-button 
            v-if="prevChapter" 
            @click="goToChapter(prevChapter.chapterId || prevChapter.id)"
          >
            上一章
          </el-button>
          <el-button 
            v-if="nextChapter" 
            @click="goToChapter(nextChapter.chapterId || nextChapter.id)"
          >
            下一章
          </el-button>
        </div>
        <div class="chapter-actions" v-if="userStore.isAuthenticated">
          <el-button @click="handleAddBookmark">添加书签</el-button>
        </div>
      </div>
      
      <h1 class="chapter-title">{{ chaptersStore.currentChapter.title }}</h1>
      
      <div class="chapter-meta">
        <span>第 {{ chaptersStore.currentChapter.chapterNumber }} 章</span>
        <span>字数：{{ chaptersStore.currentChapter.wordCount || 0 }}</span>
        <span>阅读数：{{ chaptersStore.currentChapter.viewCount || 0 }}</span>
      </div>
      
      <div class="chapter-content">
        <pre>{{ chaptersStore.currentChapter.content }}</pre>
      </div>
      
      <div class="chapter-footer">
        <el-button @click="goBack">返回小说</el-button>
        <el-button 
          v-if="prevChapter" 
          @click="goToChapter(prevChapter.chapterId || prevChapter.id)"
        >
          上一章
        </el-button>
        <el-button 
          v-if="nextChapter" 
          type="primary"
          @click="goToChapter(nextChapter.chapterId || nextChapter.id)"
        >
          下一章
        </el-button>
      </div>
    </el-card>
  </div>
  <div v-else class="loading-container">
    <el-empty description="章节不存在或加载中..." v-if="!chaptersStore.loading" />
    <el-skeleton v-else :rows="10" animated />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useChaptersStore } from '@/stores/chapters'
import { useNovelsStore } from '@/stores/novels'
import { useUserStore } from '@/stores/user'
import { useBookmarksStore } from '@/stores/bookmarks'

const route = useRoute()
const router = useRouter()
const chaptersStore = useChaptersStore()
const novelsStore = useNovelsStore()
const userStore = useUserStore()
const bookmarksStore = useBookmarksStore()

const allChapters = ref([])

const prevChapter = computed(() => {
  if (!chaptersStore.currentChapter || allChapters.value.length === 0) return null
  const currentIndex = allChapters.value.findIndex(
    c => (c.chapterId || c.id) === (chaptersStore.currentChapter.chapterId || chaptersStore.currentChapter.id)
  )
  return currentIndex > 0 ? allChapters.value[currentIndex - 1] : null
})

const nextChapter = computed(() => {
  if (!chaptersStore.currentChapter || allChapters.value.length === 0) return null
  const currentIndex = allChapters.value.findIndex(
    c => (c.chapterId || c.id) === (chaptersStore.currentChapter.chapterId || chaptersStore.currentChapter.id)
  )
  return currentIndex < allChapters.value.length - 1 ? allChapters.value[currentIndex + 1] : null
})

onMounted(async () => {
  await Promise.all([
    loadChapter(),
    loadAllChapters()
  ])
})

const loadChapter = async () => {
  await chaptersStore.fetchChapterById(route.params.chapterId)
}

const loadAllChapters = async () => {
  const result = await chaptersStore.fetchChaptersByNovelId(route.params.novelId, { limit: 100 })
  if (result.success) {
    allChapters.value = result.data || chaptersStore.chapters || []
  }
}

const goBack = () => {
  router.push(`/novels/${route.params.novelId}`)
}

const goToChapter = async (chapterId) => {
  router.push(`/novels/${route.params.novelId}/chapters/${chapterId}`)
  await loadChapter()
  window.scrollTo(0, 0)
}

const handleAddBookmark = async () => {
  const result = await bookmarksStore.createBookmark({
    novelId: parseInt(route.params.novelId),
    chapterId: parseInt(route.params.chapterId),
    position: 0
  })
  
  if (result.success) {
    ElMessage.success('书签添加成功！')
  } else {
    ElMessage.error(result.error)
  }
}
</script>

<style scoped>
.chapter-view-container {
  max-width: 900px;
  margin: var(--spacing-xl) auto;
}

.chapter-card {
  padding: var(--spacing-xl);
}

.chapter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-lg);
  padding-bottom: var(--spacing-md);
  border-bottom: 1px solid var(--border-color);
}

.chapter-nav {
  display: flex;
  gap: var(--spacing-md);
}

.chapter-title {
  margin: var(--spacing-lg) 0;
  color: var(--text-primary);
  font-size: 2em;
  font-weight: 700;
  text-align: center;
}

.chapter-meta {
  display: flex;
  justify-content: center;
  gap: var(--spacing-lg);
  margin-bottom: var(--spacing-xl);
  padding: var(--spacing-md);
  background: var(--bg-secondary);
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  font-size: 0.9em;
}

.chapter-content {
  margin: var(--spacing-xl) 0;
  padding: var(--spacing-xl);
  background: var(--bg-primary);
  border-radius: var(--radius-md);
  line-height: 2;
  font-size: 1.1em;
  color: var(--text-primary);
}

.chapter-content pre {
  margin: 0;
  white-space: pre-wrap;
  word-wrap: break-word;
  font-family: inherit;
}

.chapter-footer {
  display: flex;
  justify-content: center;
  gap: var(--spacing-md);
  margin-top: var(--spacing-xl);
  padding-top: var(--spacing-lg);
  border-top: 1px solid var(--border-color);
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
  padding: var(--spacing-2xl);
}
</style>

