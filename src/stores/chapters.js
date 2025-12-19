// 章节Store
import { defineStore } from 'pinia'
import * as chaptersAPI from '@/api/services/chapters'

export const useChaptersStore = defineStore('chapters', {
  state: () => ({
    chapters: [],
    currentChapter: null,
    loading: false,
    pagination: null
  }),

  getters: {
    getChapters: (state) => state.chapters,
    getCurrentChapter: (state) => state.currentChapter,
    isLoading: (state) => state.loading
  },

  actions: {
    async fetchChaptersByNovelId(novelId, params = {}) {
      console.log('📚 fetchChaptersByNovelId called with:', {
        novelId,
        params,
        typeof: typeof novelId
      })
      
      // 确保novelId是一个数字
      const numericNovelId = parseInt(novelId, 10)
      if (isNaN(numericNovelId)) {
        console.error('❌ Invalid novelId:', novelId)
        this.loading = false
        return { success: false, error: '无效的小说ID' }
      }
      
      this.loading = true
      try {
        const result = await chaptersAPI.getChaptersByNovelId(numericNovelId, params)
        this.chapters = result.data?.chapters || result.data || []
        this.pagination = result.data?.pagination || null
        this.loading = false
        return { success: true, data: this.chapters, pagination: this.pagination }
      } catch (error) {
        console.error('❌ Error in fetchChaptersByNovelId:', error)
        console.error('❌ Error response:', error.response)
        this.loading = false
        return { success: false, error: error.response?.data?.message || error.response?.data?.error || '获取章节列表失败' }
      }
    },

    async fetchChapterById(chapterId) {
      this.loading = true
      try {
        const result = await chaptersAPI.getChapterById(chapterId)
        this.currentChapter = result.data || result
        this.loading = false
        return { success: true, data: result.data || result }
      } catch (error) {
        this.loading = false
        return { success: false, error: error.response?.data?.message || error.response?.data?.error || '获取章节详情失败' }
      }
    },

    async createChapter(novelId, chapterData) {
      this.loading = true
      try {
        const result = await chaptersAPI.createChapter(novelId, chapterData)
        // 将新创建的章节添加到chapters数组
        const newChapter = result.data || result
        if (newChapter) {
          this.chapters.push(newChapter)
        }
        this.loading = false
        return { success: true, data: newChapter }
      } catch (error) {
        this.loading = false
        return { success: false, error: error.response?.data?.message || error.response?.data?.error || '创建章节失败' }
      }
    },

    async updateChapter(chapterId, chapterData) {
      this.loading = true
      try {
        const result = await chaptersAPI.updateChapter(chapterId, chapterData)
        // 更新chapters数组中的章节对象
        const updatedChapter = result.data || result
        if (updatedChapter) {
          const index = this.chapters.findIndex(ch => (ch.chapterId === chapterId || ch.id === chapterId))
          if (index !== -1) {
            this.chapters[index] = updatedChapter
          }
        }
        this.loading = false
        return { success: true, data: updatedChapter }
      } catch (error) {
        this.loading = false
        return { success: false, error: error.response?.data?.message || error.response?.data?.error || '更新章节失败' }
      }
    },

    async deleteChapter(chapterId) {
      this.loading = true
      try {
        await chaptersAPI.deleteChapter(chapterId)
        this.chapters = this.chapters.filter(ch => (ch.chapterId !== chapterId && ch.id !== chapterId))
        if (this.currentChapter && (this.currentChapter.chapterId === chapterId || this.currentChapter.id === chapterId)) {
          this.currentChapter = null
        }
        this.loading = false
        return { success: true }
      } catch (error) {
        this.loading = false
        return { success: false, error: error.response?.data?.message || error.response?.data?.error || '删除章节失败' }
      }
    }
  }
})
