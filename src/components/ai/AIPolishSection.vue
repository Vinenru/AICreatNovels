<template>
  <div class="ai-section">
    <el-form :model="form" label-width="100px">
      <el-form-item label="需要润色的文本">
        <el-input 
          v-model="form.content" 
          type="textarea" 
          :rows="8"
          placeholder="请输入需要润色的文本内容..."
          maxlength="2000"
          show-word-limit
        />
      </el-form-item>
      
      <el-form-item label="润色风格">
        <el-select v-model="form.style" placeholder="请选择润色风格" style="width: 100%">
          <el-option label="正式" value="formal" />
          <el-option label="随意" value="casual" />
          <el-option label="学术" value="academic" />
          <el-option label="创意" value="creative" />
        </el-select>
      </el-form-item>
      
      <el-form-item>
        <el-button 
          type="primary" 
          @click="handlePolish"
          :loading="aiStore.loading"
          size="large"
          class="scw"
        >
          开始润色
        </el-button>
      </el-form-item>
    </el-form>
    
    <div class="result-section" v-if="aiStore.aiResult">
      <h3>润色后的内容</h3>
      <el-card class="result-card">
        <div v-if="aiStore.aiResult.polishedContent">
          <p>{{ aiStore.aiResult.polishedContent }}</p>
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
  content: '',
  style: 'creative'
})

const handlePolish = async () => {
  if (!form.content.trim()) {
    ElMessage.warning('请输入需要润色的文本内容')
    return
  }
  
  const result = await aiStore.polishText(form.content, form.style)
  
  if (result.success) {
    ElMessage.success('AI润色成功！')
  } else {
    ElMessage.error(result.error || 'AI润色失败')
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