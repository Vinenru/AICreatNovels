// API服务 - 评论相关
import apiClient from "../axiosConfig";

/**
 * 创建评论
 * @param {Number} novelId - 小说ID
 * @param {Object} commentData - 评论数据 { content, parentId }
 */
export const createComment = async (novelId, commentData) => {
  const response = await apiClient.post(
    `/api/comments/${novelId}/comments`,
    commentData
  );
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};

/**
 * 获取小说评论列表
 * @param {Number} novelId - 小说ID
 * @param {Object} params - 查询参数 { page, limit }
 */
export const getCommentsByNovelId = async (novelId, params = {}) => {
  const response = await apiClient.get(`/api/comments/${novelId}/comments`, {
    params,
  });
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};

/**
 * 删除评论
 * @param {Number} commentId - 评论ID
 */
export const deleteComment = async (commentId) => {
  const response = await apiClient.delete(`/api/comments/${commentId}`);
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};

/**
 * 为小说评分
 * @param {Number} novelId - 小说ID
 * @param {Object} ratingData - 评分数据 { rating }
 */
export const rateNovel = async (novelId, ratingData) => {
  const response = await apiClient.post(
    `/api/comments/${novelId}/rating`,
    ratingData
  );
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};
