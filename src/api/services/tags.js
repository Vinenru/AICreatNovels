// API服务 - 标签相关
import apiClient from "../axiosConfig";

/**
 * 获取热门标签
 * @param {Object} params - 查询参数 { limit, page }
 */
export const getPopularTags = async (params = {}) => {
  const response = await apiClient.get("/api/tags", { params });
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};

/**
 * 搜索标签
 * @param {Object} params - 查询参数 { q, limit, page }
 */
export const searchTags = async (params) => {
  const response = await apiClient.get("/api/tags/search", { params });
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};

/**
 * 获取标签详情
 * @param {Number} tagId - 标签ID
 */
export const getTagById = async (tagId) => {
  const response = await apiClient.get(`/api/tags/${tagId}`);
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};

/**
 * 创建标签
 * @param {Object} tagData - 标签数据 { name }
 */
export const createTag = async (tagData) => {
  const response = await apiClient.post("/api/tags", tagData);
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};
