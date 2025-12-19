// API服务 - 小说相关
import apiClient from "../axiosConfig";

/**
 * 获取小说列表
 * @param {Object} params - 查询参数 { page, limit, category, search, author, status }
 */
export const getNovels = async (params = {}) => {
  const response = await apiClient.get("/api/novels", { params });
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};

/**
 * 获取小说详情
 * @param {Number} novelId - 小说ID
 */
export const getNovelById = async (novelId) => {
  const response = await apiClient.get(`/api/novels/${novelId}`);
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};

/**
 * 创建小说
 * @param {FormData} novelData - 小说数据（支持文件上传）
 */
export const createNovel = async (novelData) => {
  const response = await apiClient.post("/api/novels", novelData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};

/**
 * 更新小说信息
 * @param {Number} novelId - 小说ID
 * @param {Object} novelData - 小说数据
 */
export const updateNovel = async (novelId, novelData) => {
  const response = await apiClient.put(`/api/novels/${novelId}`, novelData);
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};

/**
 * 更新小说封面
 * @param {Number} novelId - 小说ID
 * @param {FormData} coverData - 封面文件
 */
export const updateNovelCover = async (novelId, coverData) => {
  const response = await apiClient.put(
    `/api/novels/${novelId}/cover`,
    coverData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};

/**
 * 删除小说
 * @param {Number} novelId - 小说ID
 */
export const deleteNovel = async (novelId) => {
  const response = await apiClient.delete(`/api/novels/${novelId}`);
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};
