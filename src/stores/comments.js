// 评论Store
import { defineStore } from 'pinia'
import * as commentsAPI from '@/api/services/comments'

export const useCommentsStore = defineStore('comments', {
  state: () => ({
    comments: [],
    loading: false,
    pagination: null
  }),

  getters: {
    getComments: (state) => state.comments,
    isLoading: (state) => state.loading
  },

  actions: {
    async fetchCommentsByNovelId(novelId, params = {}) {
      this.loading = true
      try {
        const result = await commentsAPI.getCommentsByNovelId(novelId, params)
        this.comments = result.data?.comments || result.data || []
        this.pagination = result.data?.pagination || null
        this.loading = false
        return { success: true, data: { comments: this.comments, pagination: this.pagination } }
      } catch (error) {
        this.loading = false
        return { success: false, error: error.response?.data?.message || error.response?.data?.error || '获取评论列表失败' }
      }
    },

    async createComment(novelId, commentData) {
      this.loading = true
      try {
        const result = await commentsAPI.createComment(novelId, commentData)
        this.loading = false
        return { success: true, data: result.data || result }
      } catch (error) {
        this.loading = false
        return { success: false, error: error.response?.data?.message || error.response?.data?.error || '添加评论失败' }
      }
    },

    async deleteComment(commentId) {
      this.loading = true
      try {
        await commentsAPI.deleteComment(commentId)
        this.comments = this.comments.filter(c => (c.commentId !== commentId && c.id !== commentId))
        this.loading = false
        return { success: true }
      } catch (error) {
        this.loading = false
        return { success: false, error: error.response?.data?.message || error.response?.data?.error || '删除评论失败' }
      }
    },

    async rateNovel(novelId, rating) {
      this.loading = true
      try {
        const result = await commentsAPI.rateNovel(novelId, { rating })
        this.loading = false
        return { success: true, data: result.data || result }
      } catch (error) {
        this.loading = false
        return { success: false, error: error.response?.data?.message || error.response?.data?.error || '评分失败' }
      }
    }
  }
})

