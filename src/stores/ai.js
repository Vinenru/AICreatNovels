import { defineStore } from 'pinia'
import * as aiAPI from '@/api/services/ai'

export const useAIStore = defineStore('ai', {
  state: () => ({
    loading: false,
    aiResult: null,
    error: null
  }),

  getters: {
    getLoading: (state) => state.loading,
    getAIResult: (state) => state.aiResult,
    getError: (state) => state.error
  },

  actions: {
    async generateContinuation(context, prompt, maxTokens = 500, temperature = 0.7) {
      this.loading = true
      this.error = null
      try {
        // 构建请求数据，如果 prompt 为空字符串则不包含该字段
        const requestData = {
          context: context.trim(),
          maxTokens,
          temperature
        }
        // 只有当 prompt 有值时才添加到请求中
        if (prompt && prompt.trim()) {
          requestData.prompt = prompt.trim()
        }
        
        const result = await aiAPI.continueContent(requestData)
        // 后端返回格式: { success: true, data: { original, continued, fullContent, usage }, message: "AI续写成功" }
        // axios 拦截器已经返回了 response.data，所以 result 就是 { success: true, data: {...}, message: "..." }
        this.aiResult = result.data || result
        this.loading = false
        return { success: true, data: this.aiResult }
      } catch (error) {
        this.loading = false
        this.error = error.response?.data?.message || error.response?.data?.error || 'AI续写失败'
        return { success: false, error: this.error }
      }
    },

    async polishText(content, style = 'creative') {
      this.loading = true
      this.error = null
      try {
        const result = await aiAPI.polishContent({ content, style })
        // 后端返回格式: { success: true, data: { polishedContent }, message: "AI润色成功" }
        this.aiResult = result.data || result
        this.loading = false
        return { success: true, data: result.data || result }
      } catch (error) {
        this.loading = false
        this.error = error.response?.data?.message || error.response?.data?.error || 'AI润色失败'
        return { success: false, error: this.error }
      }
    },

    async suggestPlot(currentContent, genre, character) {
      this.loading = true
      this.error = null
      try {
        const result = await aiAPI.suggestPlot({ currentContent, genre, character })
        // 后端返回格式: { success: true, data: { suggestions: [...] }, message: "AI情节建议生成成功" }
        this.aiResult = result.data?.suggestions || result.data || result
        this.loading = false
        return { success: true, data: result.data || result }
      } catch (error) {
        this.loading = false
        this.error = error.response?.data?.message || error.response?.data?.error || 'AI情节建议失败'
        return { success: false, error: this.error }
      }
    },

    async generateCharacter(description, genre, role) {
      this.loading = true
      this.error = null
      try {
        const result = await aiAPI.generateCharacter({ description, genre, role })
        // 后端返回格式: { success: true, data: { character: {...} }, message: "AI角色生成成功" }
        // 确保aiResult格式与模板期望一致：{ data: { character: {...} } }
        this.aiResult = result
        this.loading = false
        return { success: true, data: result.data || result }
      } catch (error) {
        this.loading = false
        this.error = error.response?.data?.message || error.response?.data?.error || 'AI角色生成失败'
        return { success: false, error: this.error }
      }
    }
  }
})