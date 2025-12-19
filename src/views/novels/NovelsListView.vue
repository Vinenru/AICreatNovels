<template>
  <div class="novels-container">
    <div class="novels-header">
      <h1>小说列表</h1>
      <router-link to="/novels/create" v-if="userStore.isAuthenticated">
        <el-button type="primary" class="scw">创建新小说</el-button>
      </router-link>
    </div>
    
    <div class="filters">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-input 
            v-model="searchKeyword" 
            placeholder="搜索小说标题或作者" 
            clearable
            @keyup.enter="handleSearch"
          />
        </el-col>
        <el-col :span="6">
          <el-select 
            v-model="filterStatus" 
            placeholder="状态" 
            clearable
            @change="handleFilterChange"
          >
            <el-option label="草稿" value="draft" />
            <el-option label="已发布" value="published" />
            <el-option label="已完成" value="completed" />
            <el-option label="暂停" value="on-hold" />
          </el-select>
        </el-col>
        <el-col :span="6">
          <el-button type="primary" @click="handleSearch" class="scw">搜索</el-button>
          <el-button @click="resetFilters">重置</el-button>
        </el-col>
      </el-row>
    </div>
    
    <el-table 
      :data="novelsWithChapterCount" 
      v-loading="novelsStore.loading || isLoadingChapters"
      style="width: 100%"
      row-key="novelId"
    >
      <el-table-column prop="coverImage" label="封面" width="100">
        <template #default="{ row }">
          <div class="cover-wrapper">
            <el-image
              :src="getCoverUrl(row)"
              fit="cover"
              class="novel-cover-image"
              :preview-src-list="[getCoverUrl(row)]"
              :preview-teleported="true"
              :lazy="true"
              @error="handleImageError"
            >
              <template #error>
                <div class="image-slot">
                  <el-icon><Picture /></el-icon>
                </div>
              </template>
            </el-image>
          </div>
        </template>
      </el-table-column>
      
      <el-table-column prop="title" label="标题" min-width="150">
        <template #default="{ row }">
          <router-link :to="`/novels/${row.novelId || row.id}`" class="novel-title-link">
            {{ row.title }}
          </router-link>
        </template>
      </el-table-column>
      
      <el-table-column prop="author" label="作者" width="120">
        <template #default="{ row }">
          {{ row.author?.username || row.author || '未知' }}
        </template>
      </el-table-column>
      
      <el-table-column prop="category" label="分类" width="100">
        <template #default="{ row }">
          {{ row.category?.name || row.category || '未分类' }}
        </template>
      </el-table-column>
      
      <el-table-column prop="tags" label="标签" width="150" align="left">
        <template #default="{ row }">
          <div class="tags-container">
            <template v-if="getTagsArray(row).length > 0">
              <el-tag
                v-for="tag in getTagsArray(row)"
                :key="tag"
                size="small"
                class="novel-tag"
              >
                {{ typeof tag === 'string' ? tag.trim() : (tag.name || tag) }}
              </el-tag>
            </template>
            <span v-else class="no-tags">无标签</span>
          </div>
        </template>
      </el-table-column>
      
      <el-table-column prop="chapterCount" label="章节数" width="100" />
      
      <el-table-column prop="viewCount" label="阅读数" width="100" />
      
      <el-table-column prop="createdAt" label="创建时间" width="150">
        <template #default="{ row }">
          {{ formatDate(row.createdAt) }}
        </template>
      </el-table-column>
      
      <el-table-column label="操作" width="180" fixed="right" align="center">
        <template #default="{ row }">
          <div class="action-buttons">
            <el-button 
              size="small" 
              @click="$router.push(`/novels/${row.novelId || row.id}/edit`)"
              v-if="userStore.isAuthenticated"
            >
              编辑
            </el-button>
            <el-button 
              size="small" 
              type="danger" 
              @click="handleDelete(row.novelId || row.id)"
              v-if="userStore.isAuthenticated"
            >
              删除
            </el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    
    <div class="pagination-container">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total="novelsStore.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import { Picture } from '@element-plus/icons-vue'
import { useNovelsStore } from '@/stores/novels'
import { useUserStore } from '@/stores/user'
import { getNovelCover, handleImageError as handleImageErrorUtil } from '@/utils/placeholder'
import * as chaptersAPI from '@/api/services/chapters'

const novelsStore = useNovelsStore()
const userStore = useUserStore()

const searchKeyword = ref('')
const filterStatus = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const novelsWithChapterCount = ref([])
const isLoadingChapters = ref(false)

onMounted(async () => {
  // 如果用户已认证，先获取最新的用户信息，确保用户 ID 是正确的
  if (userStore.isAuthenticated) {
    await userStore.fetchProfile()
  }
  // 然后获取小说列表
  fetchNovels()
})

const fetchNovels = async () => {
  // Create params object, but only include defined and non-empty values
  const params = {}

  // 调试信息：检查用户状态和用户对象结构
  console.log('User authentication status:', userStore.isAuthenticated);
  console.log('User object:', userStore.user);
  console.log('User has userId:', !!userStore.user?.userId);
  console.log('User has id:', !!userStore.user?.id);

  // 如果用户已登录，只显示该用户的小说
  if (userStore.isAuthenticated) {
    // 获取用户ID，尝试不同的字段名
    let userIdValue = null;
    
    // 尝试所有可能的用户ID字段名
    if (userStore.user?.userId) {
      userIdValue = userStore.user.userId;
      console.log('Found userId:', userIdValue);
    } else if (userStore.user?.id) {
      userIdValue = userStore.user.id;
      console.log('Found id:', userIdValue);
    } else if (userStore.user?.user_id) {
      userIdValue = userStore.user.user_id;
      console.log('Found user_id:', userIdValue);
    }
    
    // 尝试使用不同的参数名来传递用户ID
    if (userIdValue) {
      // 尝试使用userId参数名
      params.userId = userIdValue;
      // 同时尝试使用authorId参数名（如果后端API期望这个名称）
      params.authorId = userIdValue;
      // 尝试使用user_id参数名（如果后端API期望这个名称）
      params.user_id = userIdValue;
      
      console.log('Added user ID filters to params:', params);
    } else {
      console.log('User object has no userId, id, or user_id field');
    }
  }
  
  console.log('Final params before API call:', params);

  if (searchKeyword.value && searchKeyword.value.trim() !== '') {
    params.search = searchKeyword.value.trim()
  }

  if (filterStatus.value && filterStatus.value.trim() !== '') {
    params.status = filterStatus.value
  }

  // Always include pagination parameters
  params.page = currentPage.value
  params.limit = pageSize.value

  await novelsStore.fetchNovels(params)
  
  // 前端额外过滤：只显示当前用户的小说
  if (userStore.isAuthenticated && novelsStore.novels.length > 0) {
    const currentUserId = userStore.user?.userId || userStore.user?.id || userStore.user?.user_id;
    if (currentUserId) {
      // 过滤小说列表，只保留当前用户的小说
      const filteredNovels = novelsStore.novels.filter(novel => {
        // 尝试多种可能的作者ID字段名
        const novelAuthorId = novel?.author?.userId || novel?.author?.id || novel?.authorId || novel?.userId;
        console.log(`Checking novel ${novel.title} with author ID: ${novelAuthorId}, current user ID: ${currentUserId}`);
        return novelAuthorId == currentUserId;
      });
      
      console.log(`Original novels count: ${novelsStore.novels.length}, filtered novels count: ${filteredNovels.length}`);
      
      // 直接修改store中的novels数组，这样后续的章节数获取和UI渲染都会使用过滤后的列表
      novelsStore.novels = filteredNovels;
      // 更新总页数为过滤后的小说数量
      novelsStore.total = filteredNovels.length;
    }
  }
  
  // 获取每个小说的章节数
  await fetchChaptersCountForNovels()
}

const fetchChaptersCountForNovels = async () => {
  if (novelsStore.novels.length === 0) {
    novelsWithChapterCount.value = []
    return
  }
  
  isLoadingChapters.value = true
  try {
    // 使用Promise.all并行获取所有小说的章节数
    const novelsWithCount = await Promise.all(
      novelsStore.novels.map(async (novel) => {
        try {
          const novelId = novel.novelId || novel.id
          const chapterResponse = await chaptersAPI.getChaptersByNovelId(novelId, { limit: 100 })
          const chapters = chapterResponse.data?.chapters || chapterResponse.data || []
          return {
            ...novel,
            chapterCount: chapters.length
          }
        } catch (error) {
          console.error('Error fetching chapter count for novel', novel.novelId || novel.id, error)
          return {
            ...novel,
            chapterCount: 0
          }
        }
      })
    )
    
    novelsWithChapterCount.value = novelsWithCount
  } finally {
    isLoadingChapters.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchNovels()
}

const handleFilterChange = () => {
  currentPage.value = 1
  fetchNovels()
}

const resetFilters = () => {
  searchKeyword.value = ''
  filterStatus.value = ''
  currentPage.value = 1
  fetchNovels()
}

const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  fetchNovels()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  fetchNovels()
}

const handleDelete = async (id) => {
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
    
    const result = await novelsStore.deleteNovel(id)
    
    if (result.success) {
      ElMessage.success('小说删除成功！')
      fetchNovels() // Refresh the list
    } else {
      ElMessage.error(result.error)
    }
  } catch (error) {
    // User cancelled the operation
  }
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN')
}

const getCoverUrl = (row) => {
  return getNovelCover(row.coverImage, row.cover, 60, 80)
}

const handleImageError = (event) => {
  handleImageErrorUtil(event, 60, 80)
}

const getTagsArray = (row) => {
  if (!row.tags) return []
  if (Array.isArray(row.tags)) {
    return row.tags.filter(t => t && t.trim())
  }
  if (typeof row.tags === 'string') {
    return row.tags.split(',').map(t => t.trim()).filter(t => t)
  }
  return []
}
</script>

<style scoped>
.novels-container .scw,
.novels-container .scw * {
  color: white !important;
}

.novels-container {
  max-width: 1200px;
  margin: 0 auto;
}

.novels-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-xl);
  padding: var(--spacing-lg);
  background: var(--bg-primary);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
}

.novels-header h1 {
  margin: 0;
  font-size: 2em;
  font-weight: 700;
  color: var(--text-primary);
  background: linear-gradient(135deg, var(--primary-color), var(--primary-light));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.filters {
  margin-bottom: var(--spacing-lg);
  padding: var(--spacing-lg);
  background: var(--bg-primary);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
}

.novel-title-link {
  color: var(--primary-color);
  text-decoration: none;
  font-weight: 500;
  transition: all var(--transition-fast);
}

.novel-title-link:hover {
  color: var(--primary-hover);
  text-decoration: underline;
}

:deep(.el-table) {
  border-radius: var(--radius-lg);
  overflow: hidden;
}

:deep(.el-table__header-wrapper) {
  background: linear-gradient(135deg, var(--bg-tertiary), var(--bg-secondary));
}

:deep(.el-table th) {
  background: transparent;
  color: var(--text-primary);
  font-weight: 600;
}

:deep(.el-table td) {
  padding: var(--spacing-md);
  vertical-align: middle;
}

:deep(.el-table .el-table__cell) {
  padding: 12px 0;
}

:deep(.el-table tr:hover) {
  background-color: var(--bg-secondary);
  transition: background-color 0.2s ease;
}

.tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  align-items: flex-start;
  align-content: flex-start;
  min-height: 24px;
  line-height: 1.5;
}

.novel-tag {
  margin: 0;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.novel-tag:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.no-tags {
  color: var(--text-tertiary, #999);
  font-size: 12px;
  font-style: italic;
  line-height: 24px;
  display: inline-block;
}

.action-buttons {
  display: flex;
  gap: 8px;
  justify-content: center;
  align-items: center;
  flex-wrap: nowrap;
}

.action-buttons .el-button {
  margin: 0;
  white-space: nowrap;
}

.cover-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
}

.novel-cover-image {
  width: 60px;
  height: 80px;
  border-radius: var(--radius-md);
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  cursor: pointer;
}

.novel-cover-image:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.image-slot {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-size: 20px;
}

:deep(.el-image__inner) {
  transition: transform 0.3s ease;
}

:deep(.el-image__inner:hover) {
  transform: scale(1.05);
}

.pagination-container {
  margin-top: var(--spacing-xl);
  padding: var(--spacing-lg);
  display: flex;
  justify-content: center;
  background: var(--bg-primary);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
}

@media (max-width: 768px) {
  .novels-header {
    flex-direction: column;
    gap: var(--spacing-md);
    align-items: stretch;
  }
  
  .novels-header h1 {
    font-size: 1.5em;
    text-align: center;
  }
  
  .filters {
    padding: var(--spacing-md);
  }
  
  :deep(.el-table) {
    font-size: 12px;
  }
}
</style>