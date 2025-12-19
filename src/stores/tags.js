// 标签Store
import { defineStore } from 'pinia'
import * as tagsAPI from '@/api/services/tags'

export const useTagsStore = defineStore('tags', {
  state: () => ({
    tags: [],
    currentTag: null,
    loading: false
  }),

  getters: {
    getTags: (state) => state.tags,
    getCurrentTag: (state) => state.currentTag,
    isLoading: (state) => state.loading
  },

  actions: {
    async fetchPopularTags(params = {}) {
      this.loading = true
      try {
        const result = await tagsAPI.getPopularTags(params)
        this.tags = result.data?.tags || result.data || []
        this.loading = false
        return { success: true, data: this.tags }
      } catch (error) {
        this.loading = false
        return { success: false, error: error.response?.data?.message || error.response?.data?.error || '获取标签列表失败' }
      }
    },

    async searchTags(keyword, params = {}) {
      this.loading = true
      try {
        const result = await tagsAPI.searchTags({ q: keyword, ...params })
        this.tags = result.data?.tags || result.data || []
        this.loading = false
        return { success: true, data: this.tags }
      } catch (error) {
        this.loading = false
        return { success: false, error: error.response?.data?.message || error.response?.data?.error || '搜索标签失败' }
      }
    }
  }
})

