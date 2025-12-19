// API服务 - AI功能相关
import apiClient from "../axiosConfig";

/**
 * AI续写内容
 * @param {Object} data - 续写数据 { context, prompt, maxTokens, temperature }
 */
export const continueContent = async (data) => {
  const response = await apiClient.post("/api/ai/continue", data);
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};

/**
 * AI润色内容
 * @param {Object} data - 润色数据 { content, style }
 */
export const polishContent = async (data) => {
  const response = await apiClient.post("/api/ai/polish", data);
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};

/**
 * AI情节建议
 * @param {Object} data - 情节数据 { currentContent, genre, character }
 */
export const suggestPlot = async (data) => {
  const response = await apiClient.post("/api/ai/suggest-plot", data);
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};

/**
 * AI角色生成
 * @param {Object} data - 角色数据 { description, genre, role }
 */
export const generateCharacter = async (data) => {
  const response = await apiClient.post("/api/ai/generate-character", data);
  // axios拦截器已经返回了response.data，所以这里直接返回response
  return response;
};
