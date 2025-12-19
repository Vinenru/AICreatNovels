import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { requestDebugger } from '@/utils/debug/apiDebugger'
import TokenManager from '@/utils/tokenManager'
import AuthDebugger from '@/utils/authDebugger'

// Create axios instance
const apiClient = axios.create({
  baseURL: '',  // 修改：移除baseURL，因为后端路由已经包含/api前缀
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求队列管理，用于处理并发请求中的token刷新
let isRefreshing = false
let subscribers = []

// 添加请求到队列
const addSubscriber = (callback) => {
  subscribers.push(callback)
}

// 处理队列中的所有请求
const onAccessTokenRefreshed = (token) => {
  subscribers.forEach(callback => callback(token))
  subscribers = []
}

// Request interceptor
apiClient.interceptors.request.use(
  async (config) => {
    // Add token to headers if available
    const token = TokenManager.getToken();
    console.log('📝 Request interceptor:', {
      originalUrl: config.url,
      method: config.method,
      data: config.data,
      params: config.params
    });
    AuthDebugger.log('Request interceptor called', {
      url: config.url,
      tokenExists: !!token,
      token: token ? '***' : null
    });

    if (token) {
      // 验证token格式 and basic validity
      const isValid = TokenManager.isValidToken(token);
      AuthDebugger.logTokenInfo(token);
      AuthDebugger.log('Token validation result', isValid);

      if (isValid) {
        config.headers.Authorization = `Bearer ${token}`;
        AuthDebugger.log('Authorization header set');
      } else {
        // If token is invalid, just add the invalid token and let the response interceptor handle the 401
        // This allows the refresh logic in the response interceptor to work properly
        config.headers.Authorization = `Bearer ${token}`;
        AuthDebugger.log('Invalid token added to request, will be handled by response interceptor');
      }
    }

    // 调试日志
    requestDebugger.logRequest(config.method?.toUpperCase(), config.url, config.data);
    AuthDebugger.logRequestInfo(config.url, config.headers, config.data);

    return config
  },
  (error) => {
    // 请求错误日志
    console.error('Request Error:', error);
    return Promise.reject(error)
  }
)

// Response interceptor
apiClient.interceptors.response.use(
  (response) => {
    // 调试日志
    requestDebugger.logResponse(response.config.url, response);
    // 后端统一返回格式: { success: true, data: {...}, message: "..." }
    // 直接返回response.data，这样stores中可以直接使用result.data
    return response.data || response
  },
  async (error) => {
    console.error('API Error Details:', error); // 添加详细错误日志

    // 调试日志
    if (error.config) {
      requestDebugger.logError(error.config.url, error);
    }

    const originalRequest = error.config;

    // Handle specific error codes
    if (error.response) {
      const { status, data } = error.response

      // 记录服务器返回的详细错误信息
      if (data) {
        console.error('Server Error Response:', data);
      }

      switch (status) {
        case 401:
          // Unauthorized - token expired or invalid
          console.log('Received 401, checking if we can refresh token');
          
          // 如果是刷新token的请求失败，直接登出
          if (originalRequest.url.includes('/api/auth/refresh')) {
            console.log('Refresh token failed, logging out');
            const userStore = useUserStore();
            userStore.logout();
            ElMessage.error('登录已过期，请重新登录');
            window.location.href = '/login';
            break;
          }
          
          // 如果没有正在刷新token，则开始刷新流程
          if (!isRefreshing) {
            isRefreshing = true;
            
            try {
              const userStore = useUserStore();
              // 尝试使用用户store中的refreshToken方法
              if (userStore && typeof userStore.refreshToken === 'function') {
                const result = await userStore.refreshToken();
                
                if (result && result.success) {
                  // 刷新成功，重新处理原始请求
                  isRefreshing = false;
                  onAccessTokenRefreshed(TokenManager.getToken());
                  
                  // 重试原始请求
                  originalRequest.headers.Authorization = `Bearer ${TokenManager.getToken()}`;
                  return apiClient(originalRequest);
                } else {
                  // 刷新失败，登出用户
                  throw new Error('Token refresh failed');
                }
              } else {
                // 没有refreshToken方法，直接登出
                throw new Error('No refresh token method available');
              }
            } catch (refreshError) {
              console.error('Token refresh error:', refreshError);
              const userStore = useUserStore();
              userStore.logout();
              ElMessage.error('登录已过期，请重新登录');
              window.location.href = '/login';
              isRefreshing = false;
              return Promise.reject(refreshError);
            }
          } else {
            // 如果正在刷新token，将请求添加到队列
            return new Promise((resolve) => {
              addSubscriber((token) => {
                originalRequest.headers.Authorization = `Bearer ${token}`;
                resolve(apiClient(originalRequest));
              });
            }).then((response) => {
              isRefreshing = false;
              return response;
            }).catch((err) => {
              isRefreshing = false;
              return Promise.reject(err);
            });
          }
          break

        case 403:
          // Forbidden - 可能是token无效
          console.log('Received 403, checking token validity');
          const token = TokenManager.getToken();
          if (token && !TokenManager.isValidToken(token)) {
            // Token无效，执行登出操作
            console.log('Token is invalid, logging out user');
            const userStore = useUserStore();
            userStore.logout();
            ElMessage.error('令牌无效，请重新登录');
            window.location.href = '/login';
          } else {
            // 其他403错误
            ElMessage.error(data?.message || '没有权限访问此资源')
          }
          break

        case 404:
          // Resource not found - 提供更详细的404错误信息
          const errorMessage = data?.message || '请求的资源不存在';
          ElMessage.error(`${errorMessage}。请检查后端API路由是否正确配置。请求路径: ${error.config?.url}`);
          console.error('404 Error Details:', {
            requestedUrl: error.config?.url,
            response: data
          });
          break

        case 500:
          // Server error - 显示更具体的错误信息
          ElMessage.error(data?.message || data?.error || '服务器内部错误，请稍后重试')
          break

        default:
          // Other errors
          const message = data?.message || data?.error || '请求失败'
          ElMessage.error(message)
      }
    } else if (error.request) {
      // Network error
      console.error('Network Error:', error.request);
      ElMessage.error('网络连接失败，请检查网络后重试')
    } else {
      // Other errors
      console.error('Request Configuration Error:', error.message);
      ElMessage.error(error.message || '请求配置错误')
    }

    return Promise.reject(error)
  }
)

export default apiClient
