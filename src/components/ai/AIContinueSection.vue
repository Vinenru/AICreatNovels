<template>
  <div class="ai-section">
    <el-form :model="form" label-width="100px">
      <el-form-item label="现有文本">
        <el-input 
          v-model="form.context" 
          type="textarea" 
          :rows="6"
          placeholder="请输入需要续写的文本内容..."
          maxlength="2000"
          show-word-limit
        />
      </el-form-item>
      
      <el-form-item label="创作提示">
        <el-input 
          v-model="form.prompt" 
          type="textarea" 
          :rows="3"
          placeholder="请输入创作提示，如：保持悬疑氛围，增加紧张感（可选）"
          maxlength="500"
          show-word-limit
        />
      </el-form-item>
      
      <el-form-item label="生成长度">
        <el-slider 
          v-model="form.maxTokens" 
          :min="100" 
          :max="2000" 
          :step="100"
          show-input
        />
      </el-form-item>
      
      <el-form-item label="创造性">
        <el-slider 
          v-model="form.temperature" 
          :min="0" 
          :max="1" 
          :step="0.1"
          show-input
          :format-tooltip="(val) => val.toFixed(1)"
        />
      </el-form-item>
      
      <el-form-item>
        <el-button 
          type="primary" 
          @click="handleGenerate"
          :loading="aiStore.loading"
          size="large"
          class="scw"
        >
          生成续写内容
        </el-button>
      </el-form-item>
    </el-form>
    
    <div class="result-section" v-if="aiStore.aiResult">
      <h3>AI续写结果</h3>
      
      <!-- 原始内容 -->
      <el-card class="result-card original-card" v-if="resultData.original">
        <template #header>
          <div class="card-header">
            <span class="card-title">原始内容</span>
          </div>
        </template>
        <div class="content-text">{{ resultData.original }}</div>
      </el-card>

      <!-- 续写内容 -->
      <el-card class="result-card continued-card" v-if="resultData.continued">
        <template #header>
          <div class="card-header">
            <span class="card-title">续写内容</span>
            <el-tag type="success" size="small">AI生成</el-tag>
          </div>
        </template>
        <div class="content-text">{{ resultData.continued }}</div>
      </el-card>

      <!-- 完整内容 -->
      <el-card class="result-card full-card" v-if="resultData.fullContent">
        <template #header>
          <div class="card-header">
            <span class="card-title">完整内容</span>
            <el-button 
              type="primary" 
              size="small" 
              @click="copyFullContent"
              class="scw"
            >
              <el-icon v-if="!copySuccess" style="margin-right: 4px;"><DocumentCopy /></el-icon>
              <el-icon v-else style="margin-right: 4px;"><Check /></el-icon>
              {{ copySuccess ? '已复制' : '复制全文' }}
            </el-button>
          </div>
        </template>
        <div class="content-text full-content-text">{{ resultData.fullContent }}</div>
      </el-card>

      <!-- 使用统计 -->
      <div class="usage-info" v-if="resultData.usage">
        <el-tag type="info" size="small">
          提示词: {{ resultData.usage.prompt_tokens || 0 }} tokens
        </el-tag>
        <el-tag type="info" size="small">
          生成: {{ resultData.usage.completion_tokens || 0 }} tokens
        </el-tag>
        <el-tag type="info" size="small">
          总计: {{ (resultData.usage.prompt_tokens || 0) + (resultData.usage.completion_tokens || 0) }} tokens
        </el-tag>
      </div>
    </div>
    
    <div class="error-section" v-if="aiStore.error">
      <el-alert
        :title="aiStore.error"
        type="error"
        :closable="false"
      />
    </div>
  </div>
</template>

<script setup>
import { reactive, computed, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useAIStore } from '@/stores/ai'

const aiStore = useAIStore()
const copySuccess = ref(false)

const form = reactive({
  context: '',
  prompt: '',
  maxTokens: 500,
  temperature: 0.7
})

// 处理返回结果数据，确保正确解析
const resultData = computed(() => {
  if (!aiStore.aiResult) return null
  
  // 如果 result 是 data 对象，直接使用
  if (aiStore.aiResult.original || aiStore.aiResult.continued) {
    return aiStore.aiResult
  }
  
  // 如果 result 是嵌套的 data 结构
  if (aiStore.aiResult.data) {
    return aiStore.aiResult.data
  }
  
  // 如果 result 是字符串，尝试解析
  if (typeof aiStore.aiResult === 'string') {
    try {
      const parsed = JSON.parse(aiStore.aiResult)
      return parsed.data || parsed
    } catch {
      return { continued: aiStore.aiResult }
    }
  }
  
  return aiStore.aiResult
})

const handleGenerate = async () => {
  if (!form.context.trim()) {
    ElMessage.warning('请输入需要续写的文本内容')
    return
  }
  
  copySuccess.value = false
  
  const result = await aiStore.generateContinuation(
    form.context, 
    form.prompt, 
    form.maxTokens, 
    form.temperature
  )
  
  if (result.success) {
    ElMessage.success('AI续写成功！')
  } else {
    ElMessage.error(result.error || 'AI续写失败')
  }
}

const copyFullContent = async () => {
  if (!resultData.value?.fullContent) return
  
  try {
    await navigator.clipboard.writeText(resultData.value.fullContent)
    copySuccess.value = true
    ElMessage.success('已复制到剪贴板')
    setTimeout(() => {
      copySuccess.value = false
    }, 2000)
  } catch (err) {
    // 降级方案：使用传统方法
    const textArea = document.createElement('textarea')
    textArea.value = resultData.value.fullContent
    document.body.appendChild(textArea)
    textArea.select()
    try {
      document.execCommand('copy')
      copySuccess.value = true
      ElMessage.success('已复制到剪贴板')
      setTimeout(() => {
        copySuccess.value = false
      }, 2000)
    } catch (e) {
      ElMessage.error('复制失败，请手动复制')
    }
    document.body.removeChild(textArea)
  }
}
</script>

<style scoped>
.ai-section .scw,
.ai-section .scw * {
  color: white !important;
}

.ai-section {
  padding: 20px 0;
}

.result-section {
  margin-top: 30px;
}

.result-section h3 {
  margin-bottom: 20px;
  color: #333;
  font-size: 20px;
  font-weight: 600;
}

.result-card {
  margin-bottom: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.original-card {
  border-left: 4px solid #409eff;
}

.continued-card {
  border-left: 4px solid #67c23a;
}

.full-card {
  border-left: 4px solid #e6a23c;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.content-text {
  line-height: 1.8;
  color: #606266;
  font-size: 14px;
  white-space: pre-wrap;
  word-wrap: break-word;
  padding: 10px 0;
}

.full-content-text {
  background: linear-gradient(to bottom, #f5f7fa 0%, transparent 100%);
  padding: 15px;
  border-radius: 4px;
  max-height: 500px;
  overflow-y: auto;
}

.usage-info {
  margin-top: 15px;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.error-section {
  margin-top: 20px;
}

/* 滚动条样式 */
.full-content-text::-webkit-scrollbar {
  width: 8px;
}

.full-content-text::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.full-content-text::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

.full-content-text::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>