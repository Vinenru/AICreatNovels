// src/utils/tokenManager.js
// JWT token 管理工具

class TokenManager {
  /**
   * 获取存储的token
   * @returns {string|null} JWT token 或 null
   */
  static getToken() {
    return localStorage.getItem('token');
  }

  /**
   * 存储token
   * @param {string} token - JWT token
   */
  static setToken(token) {
    if (token) {
      localStorage.setItem('token', token);
    }
  }

  /**
   * 移除token
   */
  static removeToken() {
    localStorage.removeItem('token');
  }

  /**
   * 验证JWT token格式和过期时间
   * @param {string} token - JWT token
   * @returns {boolean} token是否有效
   */
  static isValidToken(token) {
    try {
      if (!token || typeof token !== 'string') {
        return false;
      }

      // 检查token格式 (JWT有3个部分，用.分隔)
      const parts = token.split('.');
      if (parts.length !== 3) {
        console.warn('Token格式不正确');
        return false;
      }

      // 解码payload部分 (不验证签名，仅检查过期时间)
      const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));

      // 检查是否过期
      const currentTime = Math.floor(Date.now() / 1000);
      if (payload.exp && payload.exp < currentTime) {
        console.warn('Token已过期');
        return false;
      }

      // 检查是否即将过期 (提前5分钟)
      const exp = payload.exp;
      const timeUntilExpiry = exp - currentTime;
      if (timeUntilExpiry < 300) { // 300秒 = 5分钟
        console.warn(`Token即将在 ${Math.floor(timeUntilExpiry / 60)} 分钟内过期`);
      }

      return true;
    } catch (error) {
      console.error('Token验证失败:', error);
      return false;
    }
  }

  /**
   * 检查token是否即将过期
   * @param {string} token - JWT token
   * @param {number} bufferSeconds - 提前多少秒认为即将过期，默认300秒(5分钟)
   * @returns {boolean} token是否即将过期
   */
  static isTokenExpiringSoon(token, bufferSeconds = 300) {
    try {
      if (!token) return true; // 没有token认为即将过期

      const parts = token.split('.');
      if (parts.length !== 3) return true;

      const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
      const currentTime = Math.floor(Date.now() / 1000);
      const timeUntilExpiry = payload.exp - currentTime;

      return timeUntilExpiry <= bufferSeconds;
    } catch (error) {
      console.error('检查token过期状态失败:', error);
      return true;
    }
  }

  /**
   * 获取token的过期时间
   * @param {string} token - JWT token
   * @returns {Date|null} 过期时间或null
   */
  static getTokenExpiry(token) {
    try {
      if (!token) return null;

      const parts = token.split('.');
      if (parts.length !== 3) return null;

      const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
      return new Date(payload.exp * 1000);
    } catch (error) {
      console.error('获取token过期时间失败:', error);
      return null;
    }
  }

  /**
   * 刷新token
   * @param {Function} refreshTokenApi - 刷新token的API函数
   * @returns {Promise<string|null>} 新token或null
   */
  static async refreshToken(refreshTokenApi) {
    try {
      if (!refreshTokenApi) {
        console.error('刷新token的API函数未提供');
        return null;
      }

      const response = await refreshTokenApi();
      if (response && response.token) {
        this.setToken(response.token);
        return response.token;
      }
      return null;
    } catch (error) {
      console.error('刷新token失败:', error);
      return null;
    }
  }

  /**
   * 检查token是否已过期（包括即将过期）
   * @param {string} token - JWT token
   * @returns {boolean} token是否已过期或即将过期
   */
  static isTokenExpired(token) {
    try {
      if (!token) return true;

      const parts = token.split('.');
      if (parts.length !== 3) return true;

      const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
      const currentTime = Math.floor(Date.now() / 1000);
      
      // 检查是否过期
      if (payload.exp && payload.exp < currentTime) {
        return true;
      }
      
      // 检查是否即将过期（提前1分钟）
      const timeUntilExpiry = payload.exp - currentTime;
      return timeUntilExpiry <= 60;
    } catch (error) {
      console.error('检查token过期状态失败:', error);
      return true;
    }
  }
}

export default TokenManager;
