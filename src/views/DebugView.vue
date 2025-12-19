<template>
  <div class="debug-container">
    <h2>API调试工具</h2>
    
    <el-card class="debug-card">
      <h3>连接测试</h3>
      <el-button @click="testConnection">测试API连接</el-button>
      
      <div v-if="connectionResult" class="result" :class="{ success: connectionResult.success, error: !connectionResult.success }">
        <h4>连接测试结果:</h4>
        <pre>{{ JSON.stringify(connectionResult, null, 2) }}</pre>
      </div>
    </el-card>
    
    <el-card class="debug-card">
      <h3>登录测试</h3>
      <el-form :model="loginForm" label-width="100px">
        <el-form-item label="邮箱">
          <el-input v-model="loginForm.email" placeholder="请输入测试邮箱" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="loginForm.password" type="password" placeholder="请输入测试密码" />
        </el-form-item>
        <el-form-item>
          <el-button @click="testLogin">测试登录API</el-button>
        </el-form-item>
      </el-form>
      
      <div v-if="loginResult" class="result" :class="{ success: loginResult.success, error: !loginResult.success }">
        <h4>登录测试结果:</h4>
        <pre>{{ JSON.stringify(loginResult, null, 2) }}</pre>
      </div>
    </el-card>
    
    <el-card class="debug-card">
      <h3>注册测试</h3>
      <el-form :model="registerForm" label-width="100px">
        <el-form-item label="用户名">
          <el-input v-model="registerForm.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="registerForm.email" type="email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="registerForm.password" type="password" placeholder="请输入密码" />
        </el-form-item>
        <el-form-item>
          <el-button @click="testRegister">测试注册API</el-button>
        </el-form-item>
      </el-form>
      
      <div v-if="registerResult" class="result" :class="{ success: registerResult.success, error: !registerResult.success }">
        <h4>注册测试结果:</h4>
        <pre>{{ JSON.stringify(registerResult, null, 2) }}</pre>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { testAPIConnection, testLoginAPI, testRegisterAPI } from '@/utils/debug/apiTester';

const connectionResult = ref(null);
const loginResult = ref(null);
const registerResult = ref(null);

const loginForm = ref({
  email: '',
  password: ''
});

const registerForm = ref({
  username: '',
  email: '',
  password: ''
});

const testConnection = async () => {
  connectionResult.value = await testAPIConnection();
};

const testLogin = async () => {
  loginResult.value = await testLoginAPI(loginForm.value);
};

const testRegister = async () => {
  registerResult.value = await testRegisterAPI(registerForm.value);
};
</script>

<style scoped>
.debug-container {
  max-width: 800px;
  margin: 20px auto;
  padding: 20px;
}

.debug-card {
  margin-bottom: 20px;
  padding: 20px;
}

.result {
  margin-top: 15px;
  padding: 10px;
  border-radius: 4px;
}

.result.success {
  background-color: #f0f9ff;
  border: 1px solid #409eff;
  color: #409eff;
}

.result.error {
  background-color: #fef0f0;
  border: 1px solid #f56c6c;
  color: #f56c6c;
}

.result pre {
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