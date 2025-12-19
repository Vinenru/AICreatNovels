<template>
  <div>
    <el-dialog
      v-model="showErrorDialog"
      title="错误"
      width="40%"
      center
    >
      <div class="error-content">
        <el-icon class="error-icon"><Warning /></el-icon>
        <p class="error-message">{{ errorMessage }}</p>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showErrorDialog = false">关闭</el-button>
          <el-button type="primary" @click="retryAction" v-if="hasRetry">重试</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Warning } from '@element-plus/icons-vue'

const showErrorDialog = ref(false)
const errorMessage = ref('')
const hasRetry = ref(false)
let retryCallback = null

// Function to show error
const showError = (message, canRetry = false, retryFn = null) => {
  errorMessage.value = message
  hasRetry.value = canRetry
  retryCallback = retryFn
  showErrorDialog.value = true
}

// Function to retry action
const retryAction = () => {
  if (retryCallback) {
    retryCallback()
    showErrorDialog.value = false
  }
}

// Expose the showError function globally
defineExpose({
  showError
})
</script>

<style scoped>
.error-content {
  text-align: center;
  padding: 20px 0;
}

.error-icon {
  font-size: 48px;
  color: #f56c6c;
  margin-bottom: 15px;
}

.error-message {
  font-size: 16px;
  color: #606266;
  line-height: 1.5;
}
</style>