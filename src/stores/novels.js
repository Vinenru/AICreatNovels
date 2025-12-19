import { defineStore } from 'pinia'
import * as novelsAPI from '@/api/services/novels'

export const useNovelsStore = defineStore('novels', {
  state: () => ({
    novels: [],
    currentNovel: null,
    loading: false,
    total: 0,
    pageSize: 10,
    currentPage: 1
  }),

  getters: {
    getNovels: (state) => state.novels,
    getCurrentNovel: (state) => state.currentNovel,
    isLoading: (state) => state.loading
  },

  actions: {
    async fetchNovels(params = {}) {
      this.loading = true
      try {
        // Clean up params to ensure only valid values are included
        const cleanedParams = {}
        for (const [key, value] of Object.entries(params)) {
          if (value !== null && value !== undefined && value !== '') {
            cleanedParams[key] = value
          }
        }

        const result = await novelsAPI.getNovels(cleanedParams)
        // 后端返回格式: { success: true, data: { novels: [...], pagination: {...} }, message: "获取小说列表成功" }
        const novels = result.data?.novels || result.data?.items || (Array.isArray(result.data) ? result.data : [])
        const pagination = result.data?.pagination || {}
        
        this.novels = novels
        this.total = pagination.totalItems || novels.length
        this.currentPage = pagination.currentPage || params.page || 1
        
        this.loading = false
        return { success: true, data: { novels, pagination } }
      } catch (error) {
        this.loading = false
        console.error('Error fetching novels:', error)
        this.novels = []
        this.total = 0
        return { success: false, error: error.response?.data?.message || error.response?.data?.error || '获取小说列表失败' }
      }
    },

    async fetchNovelById(id) {
      this.loading = true
      try {
        const result = await novelsAPI.getNovelById(id)
        // 后端返回格式: { success: true, data: { novelId, title, ... }, message: "获取小说详情成功" }
        this.currentNovel = result.data || result
        this.loading = false
        return { success: true, data: result.data || result }
      } catch (error) {
        this.loading = false
        return { success: false, error: error.response?.data?.message || error.response?.data?.error || '获取小说详情失败' }
      }
    },

    async createNovel(novelData) {
      this.loading = true
      try {
        const result = await novelsAPI.createNovel(novelData)
        // 后端返回格式: { success: true, data: { novelId, title, ... }, message: "小说创建成功" }
        this.loading = false
        return { success: true, data: result.data || result }
      } catch (error) {
        this.loading = false
        return { success: false, error: error.response?.data?.message || error.response?.data?.error || '创建小说失败' }
      }
    },

    async updateNovel(id, novelData) {
      this.loading = true
      try {
        const result = await novelsAPI.updateNovel(id, novelData)
        // 后端返回格式: { success: true, data: { original: {...}, updated: {...} }, message: "小说更新成功" }
        const updatedNovel = result.data?.updated || result.data || result
        // 更新本地存储的小说信息
        const index = this.novels.findIndex(novel => (novel.novelId === id || novel.id === id))
        if (index !== -1) {
          this.novels[index] = updatedNovel
        }
        if (this.currentNovel && (this.currentNovel.novelId === id || this.currentNovel.id === id)) {
          this.currentNovel = updatedNovel
        }
        this.loading = false
        return { success: true, data: updatedNovel }
      } catch (error) {
        this.loading = false
        return { success: false, error: error.response?.data?.message || error.response?.data?.error || '更新小说失败' }
      }
    },

    async updateCover(id, coverData) {
      this.loading = true
      try {
        const result = await novelsAPI.updateNovelCover(id, coverData)
        // 后端返回格式: { success: true, data: { coverImage: "...", ... }, message: "小说封面更新成功" }
        const coverImage = result.data?.coverImage || result.data?.cover
        // 更新本地存储的小说封面
        if (this.currentNovel && (this.currentNovel.novelId === id || this.currentNovel.id === id)) {
          this.currentNovel.coverImage = coverImage
          this.currentNovel.cover = coverImage
        }
        const index = this.novels.findIndex(novel => (novel.novelId === id || novel.id === id))
        if (index !== -1) {
          this.novels[index].coverImage = coverImage
          this.novels[index].cover = coverImage
        }
        this.loading = false
        return { success: true, data: result.data || result }
      } catch (error) {
        this.loading = false
        return { success: false, error: error.response?.data?.message || error.response?.data?.error || '更新封面失败' }
      }
    },

    async deleteNovel(id) {
      this.loading = true
      try {
        await novelsAPI.deleteNovel(id)
        // 从本地数组中移除该小说
        this.novels = this.novels.filter(novel => (novel.novelId !== id && novel.id !== id))
        if (this.currentNovel && (this.currentNovel.novelId === id || this.currentNovel.id === id)) {
          this.currentNovel = null
        }
        this.loading = false
        return { success: true }
      } catch (error) {
        this.loading = false
        return { success: false, error: error.response?.data?.message || error.response?.data?.error || '删除小说失败' }
      }
    }
  }
})