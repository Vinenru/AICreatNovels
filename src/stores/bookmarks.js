// 书签Store
import { defineStore } from 'pinia'
import * as bookmarksAPI from '@/api/services/bookmarks'

export const useBookmarksStore = defineStore('bookmarks', {
  state: () => ({
    bookmarks: [],
    loading: false,
    pagination: null
  }),

  getters: {
    getBookmarks: (state) => state.bookmarks,
    isLoading: (state) => state.loading
  },

  actions: {
    async fetchUserBookmarks(params = {}) {
      this.loading = true
      try {
        const result = await bookmarksAPI.getUserBookmarks(params)
        this.bookmarks = result.data?.bookmarks || result.data || []
        this.pagination = result.data?.pagination || null
        this.loading = false
        return { success: true, data: { bookmarks: this.bookmarks, pagination: this.pagination } }
      } catch (error) {
        this.loading = false
        return { success: false, error: error.response?.data?.message || error.response?.data?.error || '获取书签列表失败' }
      }
    },

    async createBookmark(bookmarkData) {
      this.loading = true
      try {
        const result = await bookmarksAPI.createBookmark(bookmarkData)
        this.loading = false
        return { success: true, data: result.data || result }
      } catch (error) {
        this.loading = false
        return { success: false, error: error.response?.data?.message || error.response?.data?.error || '添加书签失败' }
      }
    },

    async deleteBookmark(bookmarkId) {
      this.loading = true
      try {
        await bookmarksAPI.deleteBookmark(bookmarkId)
        this.bookmarks = this.bookmarks.filter(b => (b.bookmarkId !== bookmarkId && b.id !== bookmarkId))
        this.loading = false
        return { success: true }
      } catch (error) {
        this.loading = false
        return { success: false, error: error.response?.data?.message || error.response?.data?.error || '删除书签失败' }
      }
    },

    async updateBookmarkPosition(bookmarkId, position) {
      this.loading = true
      try {
        const result = await bookmarksAPI.updateBookmarkPosition(bookmarkId, { position })
        this.loading = false
        return { success: true, data: result.data || result }
      } catch (error) {
        this.loading = false
        return { success: false, error: error.response?.data?.message || error.response?.data?.error || '更新书签位置失败' }
      }
    }
  }
})

