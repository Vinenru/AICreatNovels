<template>
  <div class="test-container">
    <h1>测试章节创建</h1>
    <el-button @click="testGetChaptersByNovelId">测试获取章节列表</el-button>
    <el-button @click="testCreateChapter">测试创建章节</el-button>
  </div>
</template>

<script setup>
import { useChaptersStore } from '@/stores/chapters'
import { ElMessage } from 'element-plus'
import { useRoute } from 'vue-router'

const chaptersStore = useChaptersStore()
const route = useRoute()

const testGetChaptersByNovelId = async () => {
  console.log('=== 测试获取章节列表 ===')
  console.log('Route params:', route.params)
  
  // 使用硬编码的小说ID进行测试
  const testNovelId = 1
  console.log('使用测试novelId:', testNovelId)
  
  try {
    const result = await chaptersStore.fetchChaptersByNovelId(testNovelId, { limit: 100 })
    console.log('获取章节列表结果:', result)
    if (result.success) {
      ElMessage.success('获取章节列表成功')
    } else {
      ElMessage.error(`获取章节列表失败: ${result.error}`)
    }
  } catch (error) {
    console.error('获取章节列表异常:', error)
    ElMessage.error('获取章节列表异常')
  }
}

const testCreateChapter = async () => {
  console.log('=== 测试创建章节 ===')
  
  // 使用硬编码的小说ID进行测试
  const testNovelId = 1
  const testChapterData = {
    title: '测试章节',
    content: '测试内容',
    chapterNumber: 1
  }
  
  console.log('使用测试novelId:', testNovelId)
  console.log('测试章节数据:', testChapterData)
  
  try {
    const result = await chaptersStore.createChapter(testNovelId, testChapterData)
    console.log('创建章节结果:', result)
    if (result.success) {
      ElMessage.success('创建章节成功')
    } else {
      ElMessage.error(`创建章节失败: ${result.error}`)
    }
  } catch (error) {
    console.error('创建章节异常:', error)
    ElMessage.error('创建章节异常')
  }
}
</script>

<style scoped>
.test-container {
  padding: 20px;
}
</style>