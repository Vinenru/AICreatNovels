<template>
  <div class="ai-section">
    <el-form :model="form" label-width="100px">
      <el-form-item label="当前内容">
        <el-input 
          v-model="form.currentContent" 
          type="textarea" 
          :rows="6"
          placeholder="请输入当前小说的内容，包括上下文和当前情节..."
          maxlength="2000"
          show-word-limit
        />
      </el-form-item>
      
      <el-form-item label="小说类型（可选）">
        <el-input 
          v-model="form.genre" 
          placeholder="如：fantasy, romance, mystery等（可选）"
        />
      </el-form-item>
      
      <el-form-item label="角色信息（可选）">
        <el-input 
          v-model="form.character" 
          placeholder="主要角色信息（可选）"
        />
      </el-form-item>
      
      <el-form-item>
        <el-button 
          type="primary" 
          @click="handleSuggestPlot"
          :loading="aiStore.loading"
          size="large"
          class="scw"
        >
          获取情节建议
        </el-button>
      </el-form-item>
    </el-form>
    
    <div class="result-section" v-if="aiStore.aiResult">
      <h3>情节发展建议</h3>
      <el-card class="result-card">
        <div v-if="Array.isArray(aiStore.aiResult)">
          <div v-for="(suggestion, index) in aiStore.aiResult" :key="index" class="suggestion-item">
            <p>{{ suggestion }}</p>
          </div>
        </div>
        <div v-else-if="typeof aiStore.aiResult === 'string'">
          <p>{{ aiStore.aiResult }}</p>
        </div>
        <div v-else>
          <p>{{ JSON.stringify(aiStore.aiResult) }}</p>
        </div>
      </el-card>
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
import { reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { useAIStore } from '@/stores/ai'

const aiStore = useAIStore()

const form = reactive({
  currentContent: '',
  genre: '',
  character: ''
})

const handleSuggestPlot = async () => {
  if (!form.currentContent.trim()) {
    ElMessage.warning('请输入当前内容')
    return
  }
  
  const result = await aiStore.suggestPlot(form.currentContent, form.genre, form.character)
  
  if (result.success) {
    ElMessage.success('AI情节建议生成成功！')
  } else {
    ElMessage.error(result.error || 'AI情节建议失败')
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
  margin-bottom: 15px;
  color: #333;
}

.result-card {
  background-color: #f8f9fa;
}

.error-section {
  margin-top: 20px;
}
</style>