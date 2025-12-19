// 环境配置文件
const config = {
  // 开发环境后端API地址
  development: {
    API_BASE_URL: process.env.VUE_APP_API_BASE_URL || 'http://localhost:8080',
  },
  // 生产环境后端API地址
  production: {
    API_BASE_URL: process.env.VUE_APP_API_BASE_URL || '/api',
  }
};

// 根据当前环境选择配置
const currentEnv = process.env.NODE_ENV || 'development';
export default config[currentEnv];

// 也可以直接导出当前环境配置
export const API_CONFIG = {
  BASE_URL: config[currentEnv].API_BASE_URL
};