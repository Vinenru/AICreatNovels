// 分类Store
import { defineStore } from 'pinia'
import * as categoriesAPI from '@/api/services/categories'

export const useCategoriesStore = defineStore('categories', {
  state: () => ({
    categories: [],
    currentCategory: null,
    loading: false
  }),

  getters: {
    getCategories: (state) => state.categories,
    getCurrentCategory: (state) => state.currentCategory,
    isLoading: (state) => state.loading
  },

  actions: {
    async fetchCategories(params = {}) {
      this.loading = true
      try {
        const result = await categoriesAPI.getCategories(params)
        // axios拦截器返回的是 { success: true, data: { categories: [...], pagination: {...} }, message: "..." }
        // 所以这里直接访问 result.data.categories
        if (result.success && result.data) {
          this.categories = result.data.categories || []
        } else if (result.categories) {
          // 兼容直接返回 { categories: [...] } 的情况
          this.categories = result.categories
        } else if (Array.isArray(result.data)) {
          // 兼容直接返回数组的情况
          this.categories = result.data
        } else {
          this.categories = []
        }
        this.loading = false
        return { success: true, data: this.categories }
      } catch (error) {
        console.error('获取分类列表失败:', error)
        this.loading = false
        return { success: false, error: error.response?.data?.message || error.response?.data?.error || error.message || '获取分类列表失败' }
      }
    },

    async fetchCategoryById(categoryId) {
      this.loading = true
      try {
        const result = await categoriesAPI.getCategoryById(categoryId)
        // axios拦截器返回的是 { success: true, data: {...}, message: "..." }
        if (result.success && result.data) {
          this.currentCategory = result.data
        } else {
          this.currentCategory = result
        }
        this.loading = false
        return { success: true, data: this.currentCategory }
      } catch (error) {
        console.error('获取分类详情失败:', error)
        this.loading = false
        return { success: false, error: error.response?.data?.message || error.response?.data?.error || error.message || '获取分类详情失败' }
      }
    }
  }
})

