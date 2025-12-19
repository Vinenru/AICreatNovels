// API服务 - 用户认证相关
import apiClient from "../axiosConfig";

/**
 * 用户注册
 * @param {Object} userData - 用户数据 { username, email, password }
 */
export const register = async (userData) => {
  const response = await apiClient.post("/api/auth/register", userData);
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};

/**
 * 用户登录
 * @param {Object} credentials - 登录凭证 { email, password }
 */
export const login = async (credentials) => {
  const response = await apiClient.post("/api/auth/login", credentials);
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};

/**
 * 获取用户信息
 */
export const getProfile = async () => {
  const response = await apiClient.get("/api/auth/profile");
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};

/**
 * 更新用户信息
 * @param {FormData} profileData - 用户信息（支持文件上传）
 */
export const updateProfile = async (profileData) => {
  const response = await apiClient.put("/api/auth/profile", profileData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};
