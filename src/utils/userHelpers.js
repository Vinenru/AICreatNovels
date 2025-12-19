// src/utils/userHelpers.js
// 用户相关的帮助函数

/**
 * 安全获取用户头像，如果用户不存在则返回默认头像
 * @param {Object|null} user - 用户对象
 * @param {string} defaultAvatar - 默认头像路径
 * @returns {string} 头像路径
 */
export const getSafeAvatar = (user, defaultAvatar = '/default-avatar.png') => {
  if (!user) return defaultAvatar;
  return user.avatar || defaultAvatar;
};

/**
 * 安全获取用户名，如果用户不存在则返回默认值
 * @param {Object|null} user - 用户对象
 * @param {string} defaultName - 默认名称
 * @returns {string} 用户名
 */
export const getSafeUsername = (user, defaultName = '访客') => {
  if (!user) return defaultName;
  return user.username || user.email || defaultName;
};

/**
 * 安全获取用户信息，避免访问undefined属性
 * @param {Object|null} user - 用户对象
 * @returns {Object} 安全的用户信息对象
 */
export const getSafeUser = (user) => {
  if (!user) {
    return {
      username: '',
      email: '',
      avatar: '',
      bio: ''
    };
  }
  
  return {
    username: user.username || '',
    email: user.email || '',
    avatar: user.avatar || '',
    bio: user.bio || ''
  };
};