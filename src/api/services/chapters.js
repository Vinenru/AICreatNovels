// API服务 - 章节相关
import apiClient from "../axiosConfig";

/**
 * 创建章节
 * @param {Number} novelId - 小说ID
 * @param {Object} chapterData - 章节数据 { title, content, chapterNumber }
 */
export const createChapter = async (novelId, chapterData) => {
  // 使用正确的URL格式 - /api/chapters/:novelId/chapters
  const url = `/api/chapters/${novelId}/chapters`;
  console.log('🚀 createChapter called with:', {
    novelId,
    chapterData,
    url,
    urlPattern: 'api/chapters/:novelId/chapters'
  });
  
  try {
    const response = await apiClient.post(url, chapterData);
    console.log('✅ createChapter response:', response);
    return response;
  } catch (error) {
    console.error('❌ createChapter error:', error);
    console.error('❌ Full error details:', {
      message: error.message,
      config: error.config,
      response: error.response
    });
    throw error;
  }
};

/**
 * 获取小说的章节列表
 * @param {Number} novelId - 小说ID
 * @param {Object} params - 查询参数 { page, limit }
 */
export const getChaptersByNovelId = async (novelId, params = {}) => {
  // 使用正确的URL格式 - /api/chapters/:novelId/chapters
  const url = `/api/chapters/${novelId}/chapters`;
  console.log('📚 getChaptersByNovelId called with:', {
    novelId,
    params,
    url,
    urlPattern: 'api/chapters/:novelId/chapters'
  });
  
  try {
    const response = await apiClient.get(url, { params });
    console.log('✅ getChaptersByNovelId response:', response);
    return response;
  } catch (error) {
    console.error('❌ getChaptersByNovelId error:', error);
    console.error('❌ Full error details:', {
      message: error.message,
      config: error.config,
      response: error.response
    });
    throw error;
  }
};

/**
 * 获取章节详情
 * @param {Number} chapterId - 章节ID
 */
export const getChapterById = async (chapterId) => {
  const response = await apiClient.get(`/api/chapters/single/${chapterId}`);
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};

/**
 * 更新章节
 * @param {Number} chapterId - 章节ID
 * @param {Object} chapterData - 章节数据 { title, content, isPublished }
 */
export const updateChapter = async (chapterId, chapterData) => {
  const response = await apiClient.put(
    `/api/chapters/${chapterId}`,
    chapterData
  );
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};

/**
 * 删除章节
 * @param {Number} chapterId - 章节ID
 */
export const deleteChapter = async (chapterId) => {
  const response = await apiClient.delete(`/api/chapters/${chapterId}`);
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};
