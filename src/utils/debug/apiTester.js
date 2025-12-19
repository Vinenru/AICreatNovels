// API testing utilities
import apiClient from '@/api/axiosConfig';

const testAPIConnection = async () => {
  try {
    console.log('Testing API connection...');
    
    // 测试一个简单的GET请求
    const response = await apiClient.get('/health'); // 假设后端有健康检查端点
    
    console.log('API connection test successful:', response.data);
    return { success: true, data: response.data };
  } catch (error) {
    console.error('API connection test failed:', error);
    // 不抛出错误，而是返回结果，让调用者决定如何处理
    return { success: false, error: error };
  }
};

const testLoginAPI = async (credentials) => {
  try {
    console.log('Testing login API with credentials:', credentials);
    
    const response = await apiClient.post('/auth/login', credentials);
    
    console.log('Login API test successful:', response.data);
    return { success: true, data: response.data };
  } catch (error) {
    console.error('Login API test failed:', error);
    return { success: false, error: error };
  }
};

const testRegisterAPI = async (userData) => {
  try {
    console.log('Testing register API with data:', userData);
    
    const response = await apiClient.post('/auth/register', userData);
    
    console.log('Register API test successful:', response.data);
    return { success: true, data: response.data };
  } catch (error) {
    console.error('Register API test failed:', error);
    return { success: false, error: error };
  }
};

export {
  testAPIConnection,
  testLoginAPI,
  testRegisterAPI
};