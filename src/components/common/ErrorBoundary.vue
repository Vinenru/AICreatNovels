<!-- src/components/common/ErrorBoundary.vue -->
<template>
  <div v-if="hasError" class="error-boundary">
    <div class="error-content">
      <h3>页面加载出错</h3>
      <p>{{ errorMessage }}</p>
      <el-button @click="handleRetry" type="primary">重新加载</el-button>
      <el-button @click="handleReset" plain>重置页面</el-button>
    </div>
  </div>
  <slot v-else />
</template>

<script setup>
import { ref, onErrorCaptured } from 'vue'

const hasError = ref(false)
const errorMessage = ref('')

onErrorCaptured((error, instance, info) => {
  console.error('Error captured:', error, info)
  hasError.value = true
  errorMessage.value = error.message || '发生未知错误'
  
  // 发送错误报告（在实际项目中可以发送到错误收集服务）
  console.group('Error Details')
  console.error('Error:', error)
  console.error('Component Instance:', instance)
  console.error('Error Info:', info)
  console.groupEnd()
  
  return false // 阻止错误继续向上传播
})

const handleRetry = () => {
  hasError.value = false
  errorMessage.value = ''
  // 重新执行可能失败的操作
  window.location.reload()
}

const handleReset = () => {
  hasError.value = false
  errorMessage.value = ''
  // 重置到安全状态
  window.location.href = '/'
}
</script>

<style scoped>
.error-boundary {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
  padding: 20px;
}

.error-content {
  text-align: center;
  padding: 40px;
  border: 1px solid #ffccc7;
  border-radius: 8px;
  background-color: #fff2f0;
  max-width: 500px;
}

.error-content h3 {
  color: #ff4d4f;
  margin-bottom: 10px;
}

.error-content p {
  color: #666;
  margin-bottom: 20px;
  word-break: break-all;
}
</style>