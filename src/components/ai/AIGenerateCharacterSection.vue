<template>
  <div class="ai-section">
    <el-form :model="form" label-width="100px">
      <el-form-item label="角色描述">
        <el-input 
          v-model="form.description" 
          type="textarea" 
          :rows="4"
          placeholder="描述角色的基本信息，如：一个勇敢的冒险者、性格特点、背景等..."
          maxlength="500"
          show-word-limit
        />
      </el-form-item>
      
      <el-form-item label="小说类型（可选）">
        <el-input 
          v-model="form.genre" 
          placeholder="如：fantasy, romance, mystery等（可选）"
        />
      </el-form-item>
      
      <el-form-item label="角色定位">
        <el-select v-model="form.role" placeholder="请选择角色定位" style="width: 100%">
          <el-option label="主角" value="main" />
          <el-option label="配角" value="supporting" />
          <el-option label="反派" value="antagonist" />
        </el-select>
      </el-form-item>
      
      <el-form-item>
        <el-button 
          type="primary" 
          @click="handleGenerateCharacter"
          :loading="aiStore.loading"
          size="large"
          class="scw"
        >
          生成角色设定
        </el-button>
      </el-form-item>
    </el-form>
    
    <div class="result-section" v-if="aiStore.aiResult && aiStore.aiResult.data && aiStore.aiResult.data.character">
      <h3>AI生成的角色设定</h3>
      <el-card class="result-card">
        <div class="character-info">
          <h4>{{ aiStore.aiResult.data.character.name || '未命名角色' }}</h4>
          <p><strong>外貌描述：</strong>{{ aiStore.aiResult.data.character.appearance || '无外貌描述' }}</p>
          <p><strong>性格特点：</strong>{{ aiStore.aiResult.data.character.personality || '无性格描述' }}</p>
          <p><strong>背景故事：</strong>{{ aiStore.aiResult.data.character.background || '无背景故事' }}</p>
          <p v-if="aiStore.aiResult.data.character.abilities && aiStore.aiResult.data.character.abilities.length">
            <strong>特殊技能：</strong>
            <ul class="abilities-list">
              <li v-for="(ability, index) in aiStore.aiResult.data.character.abilities" :key="index">{{ ability }}</li>
            </ul>
          </p>
          <p v-else><strong>特殊技能：</strong>无特殊技能</p>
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
  description: '',
  genre: '',
  role: 'main'
})

const handleGenerateCharacter = async () => {
  if (!form.description.trim()) {
    ElMessage.warning('请输入角色描述')
    return
  }
  
  const result = await aiStore.generateCharacter(form.description, form.genre, form.role)
  
  if (result.success) {
    ElMessage.success('AI角色生成成功！')
  } else {
    ElMessage.error(result.error || 'AI角色生成失败')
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

.character-info h4 {
  margin: 0 0 10px 0;
  color: #333;
  font-size: 1.2em;
}

.character-info p {
  margin: 8px 0;
  line-height: 1.5;
}

.abilities-list {
  margin: 5px 0 5px 20px;
  padding: 0;
}

.abilities-list li {
  margin: 2px 0;
  line-height: 1.4;
}

.error-section {
  margin-top: 20px;
}
</style>