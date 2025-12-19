// API服务 - 分类相关
import apiClient from "../axiosConfig";

/**
 * 获取分类列表
 * @param {Object} params - 查询参数 { page, limit }
 */
export const getCategories = async (params = {}) => {
  const response = await apiClient.get("/api/categories", { params });
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};

/**
 * 获取分类详情
 * @param {Number} categoryId - 分类ID
 */
export const getCategoryById = async (categoryId) => {
  const response = await apiClient.get(`/api/categories/${categoryId}`);
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};

/**
 * 创建分类（需要管理员权限）
 * @param {Object} categoryData - 分类数据 { name, description }
 */
export const createCategory = async (categoryData) => {
  const response = await apiClient.post("/api/categories", categoryData);
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};

/**
 * 更新分类（需要管理员权限）
 * @param {Number} categoryId - 分类ID
 * @param {Object} categoryData - 分类数据 { name, description }
 */
export const updateCategory = async (categoryId, categoryData) => {
  const response = await apiClient.put(
    `/api/categories/${categoryId}`,
    categoryData
  );
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};

/**
 * 删除分类（需要管理员权限）
 * @param {Number} categoryId - 分类ID
 */
export const deleteCategory = async (categoryId) => {
  const response = await apiClient.delete(`/api/categories/${categoryId}`);
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};
