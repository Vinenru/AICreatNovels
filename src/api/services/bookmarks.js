// API服务 - 书签相关
import apiClient from "../axiosConfig";

/**
 * 添加书签
 * @param {Object} bookmarkData - 书签数据 { novelId, chapterId, position }
 */
export const createBookmark = async (bookmarkData) => {
  const response = await apiClient.post("/api/bookmarks", bookmarkData);
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};

/**
 * 获取用户书签列表
 * @param {Object} params - 查询参数 { page, limit }
 */
export const getUserBookmarks = async (params = {}) => {
  const response = await apiClient.get("/api/bookmarks", { params });
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};

/**
 * 删除书签
 * @param {Number} bookmarkId - 书签ID
 */
export const deleteBookmark = async (bookmarkId) => {
  const response = await apiClient.delete(`/api/bookmarks/${bookmarkId}`);
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};

/**
 * 更新书签位置
 * @param {Number} bookmarkId - 书签ID
 * @param {Object} bookmarkData - 书签数据 { position }
 */
export const updateBookmarkPosition = async (bookmarkId, bookmarkData) => {
  const response = await apiClient.put(
    `/api/bookmarks/${bookmarkId}`,
    bookmarkData
  );
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};
