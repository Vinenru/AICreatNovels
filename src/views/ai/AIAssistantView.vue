<template>
  <div class="ai-assistant-container">
    <el-tabs v-model="activeTab" type="card">
      <el-tab-pane label="AI续写" name="continue">
        <AIContinueSection />
      </el-tab-pane>
      
      <el-tab-pane label="AI润色" name="polish">
        <AIPolishSection />
      </el-tab-pane>
      
      <el-tab-pane label="情节建议" name="suggestPlot">
        <AISuggestPlotSection />
      </el-tab-pane>
      
      <el-tab-pane label="角色生成" name="generateCharacter">
        <AIGenerateCharacterSection />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import AIContinueSection from '@/components/ai/AIContinueSection.vue'
import AIPolishSection from '@/components/ai/AIPolishSection.vue'
import AISuggestPlotSection from '@/components/ai/AISuggestPlotSection.vue'
import AIGenerateCharacterSection from '@/components/ai/AIGenerateCharacterSection.vue'

const activeTab = ref('continue')
</script>

<style scoped>
.ai-assistant-container {
  max-width: 1000px;
  margin: 20px auto;
}

:deep(.el-tabs__item) {
  font-size: 16px;
}
</style>