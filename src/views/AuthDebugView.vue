<template>
  <div class="auth-debug-container">
    <h2>认证调试工具</h2>
    
    <el-card class="debug-card">
      <h3>Token状态检查</h3>
      <el-button @click="checkTokenStatus">检查当前Token状态</el-button>
      <el-button @click="clearToken" type="danger">清除Token</el-button>
      
      <div v-if="tokenInfo" class="token-info">
        <h4>Token信息:</h4>
        <pre>{{ JSON.stringify(tokenInfo, null, 2) }}</pre>
      </div>
    </el-card>
    
    <el-card class="debug-card">
      <h3>API测试</h3>
      <el-button @click="testProfileAPI">测试个人资料API</el-button>
      <el-button @click="testProtectedAPI">测试其他受保护API</el-button>
      
      <div v-if="apiResult" class="api-result" :class="{ success: apiResult.success, error: !apiResult.success }">
        <h4>API测试结果:</h4>
        <pre>{{ JSON.stringify(apiResult, null, 2) }}</pre>
      </div>
    </el-card>
    
    <el-card class="debug-card">
      <h3>Store状态</h3>
      <el-button @click="checkStoreStatus">检查Store状态</el-button>
      
      <div v-if="storeStatus" class="store-status">
        <h4>Store状态:</h4>
        <pre>{{ JSON.stringify(storeStatus, null, 2) }}</pre>
      </div>
    </el-card>
    
    <el-card class="debug-card">
      <h3>手动Token设置</h3>
      <el-input 
        v-model="manualToken" 
        type="textarea" 
        :rows="4"
        placeholder="粘贴JWT token到这里进行测试"
      />
      <el-button @click="setManualToken" style="margin-top: 10px;">设置手动Token</el-button>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useUserStore } from '@/stores/user';
import { useNovelsStore } from '@/stores/novels';
import TokenManager from '@/utils/tokenManager';
import AuthDebugger from '@/utils/authDebugger';

const userStore = useUserStore();
const novelsStore = useNovelsStore();

const tokenInfo = ref(null);
const apiResult = ref(null);
const storeStatus = ref(null);
const manualToken = ref('');

const checkTokenStatus = () => {
  const token = TokenManager.getToken();
  if (token) {
    const isValid = TokenManager.isValidToken(token);
    const expiry = TokenManager.getTokenExpiry(token);
    
    tokenInfo.value = {
      exists: !!token,
      isValid,
      expiry,
      expiresIn: isValid ? Math.floor((new Date(expiry) - new Date()) / 1000) + ' seconds' : 'N/A',
      tokenPreview: token ? token.substring(0, 20) + '...' : null
    };
    
    // 使用认证调试工具
    AuthDebugger.logTokenInfo(token);
  } else {
    tokenInfo.value = { exists: false };
  }
};

const clearToken = () => {
  TokenManager.removeToken();
  userStore.logout();
  tokenInfo.value = null;
  ElMessage.success('Token已清除');
};

const testProfileAPI = async () => {
  try {
    const result = await userStore.fetchProfile();
    apiResult.value = {
      success: result.success,
      data: result.success ? result.data : null,
      error: result.success ? null : result.error
    };
  } catch (error) {
    apiResult.value = {
      success: false,
      error: error.message || 'API调用失败'
    };
  }
};

const testProtectedAPI = async () => {
  try {
    // 测试获取小说列表API
    const result = await novelsStore.fetchNovels({ limit: 1 });
    apiResult.value = {
      success: result.success,
      data: result.success ? result.data : null,
      error: result.success ? null : result.error
    };
  } catch (error) {
    apiResult.value = {
      success: false,
      error: error.message || 'API调用失败'
    };
  }
};

const checkStoreStatus = () => {
  storeStatus.value = {
    token: userStore.token ? '***' : null,
    isAuthenticated: userStore.isAuthenticated,
    user: userStore.user ? {
      username: userStore.user.username,
      email: userStore.user.email
    } : null
  };
};

const setManualToken = () => {
  if (manualToken.value.trim()) {
    TokenManager.setToken(manualToken.value.trim());
    ElMessage.success('手动Token已设置');
    checkTokenStatus(); // 检查新设置的token
  }
};
</script>

<style scoped>
.auth-debug-container {
  max-width: 1000px;
  margin: 20px auto;
  padding: 20px;
}

.debug-card {
  margin-bottom: 20px;
  padding: 20px;
}

.token-info, .api-result, .store-status {
  margin-top: 15px;
  padding: 10px;
  border-radius: 4px;
}

.token-info {
  background-color: #f0f9ff;
  border: 1px solid #409eff;
  color: #409eff;
}

.api-result.success {
  background-color: #f0f9ff;
  border: 1px solid #67c23a;
  color: #67c23a;
}

.api-result.error {
  background-color: #fef0f0;
  border: 1px solid #f56c6c;
  color: #f56c6c;
}

.store-status {
  background-color: #f5f5f5;
  border: 1px solid #ccc;
}

.token-info pre, .api-result pre, .store-status pre {
  white-space: pre-wrap;
  word-wrap: break-word;
  margin: 10px 0;
  padding: 10px;
  background-color: rgba(0,0,0,0.05);
  border-radius: 4px;
  max-height: 300px;
  overflow-y: auto;
}
</style>