// src/utils/errorHandler.js
// 全局错误处理工具

class ErrorHandler {
  /**
   * 处理API错误
   * @param {Error} error - 错误对象
   * @param {string} context - 错误上下文
   * @returns {Object} 格式化的错误信息
   */
  static handleAPIError(error, context = '') {
    console.group(`API Error in ${context}`);
    console.error('Error details:', error);
    console.groupEnd();

    // 根据错误类型返回用户友好的信息
    if (error.response) {
      // 服务器响应错误
      const { status, data } = error.response;
      let message = `请求失败 (${status})`;
      
      switch (status) {
        case 401:
          message = '登录已过期，请重新登录';
          break;
        case 403:
          message = '没有权限访问此资源';
          break;
        case 404:
          message = '请求的资源不存在';
          break;
        case 500:
          message = '服务器内部错误，请稍后重试';
          break;
        default:
          message = data?.message || data?.error || `请求失败 (${status})`;
      }
      
      return { success: false, message, status };
    } else if (error.request) {
      // 网络错误
      return { 
        success: false, 
        message: '网络连接失败，请检查网络后重试', 
        status: 'network_error' 
      };
    } else {
      // 其他错误
      return { 
        success: false, 
        message: error.message || '请求配置错误', 
        status: 'config_error' 
      };
    }
  }

  /**
   * 处理组件渲染错误
   * @param {Error} error - 错误对象
   * @param {string} context - 错误上下文
   */
  static handleComponentError(error, context = '') {
    console.group(`Component Error in ${context}`);
    console.error('Error details:', error);
    console.error('Stack trace:', error.stack);
    console.groupEnd();

    // 可以在这里添加错误上报逻辑
    // 例如发送错误信息到监控服务
  }

  /**
   * 处理数据访问错误
   * @param {any} data - 数据
   * @param {string} path - 访问路径
   * @returns {any} 安全的默认值
   */
  static handleDataAccessError(data, path = '') {
    if (data === null || data === undefined) {
      console.warn(`Data access error at ${path}: Data is null or undefined`);
      return null;
    }
    
    return data;
  }

  /**
   * 捕获异步操作错误
   * @param {Function} asyncFn - 异步函数
   * @param {string} context - 错误上下文
   * @returns {Promise} 处理后的结果
   */
  static async captureAsyncError(asyncFn, context = '') {
    try {
      const result = await asyncFn();
      return { success: true, data: result };
    } catch (error) {
      return ErrorHandler.handleAPIError(error, context);
    }
  }

  /**
   * 全局错误处理器
   * @param {Error} err - 错误对象
   * @param {Vue} vm - Vue实例
   * @param {string} info - 错误信息
   */
  static globalErrorHandler(err, vm, info) {
    console.group('Global Error Handler');
    console.error('Error:', err);
    console.error('Vue Instance:', vm);
    console.error('Error Info:', info);
    console.error('Stack trace:', err.stack);
    console.groupEnd();

    // 这里可以添加错误上报逻辑
  }
}

export default ErrorHandler;