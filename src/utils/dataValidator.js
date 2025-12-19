// src/utils/dataValidator.js
// 数据验证和修复工具

/**
 * 安全地遍历数组或类数组对象
 * @param {*} data - 要遍历的数据
 * @param {Function} callback - 遍历回调函数
 * @returns {void}
 */
export function safeForEach(data, callback) {
  if (!data) {
    return;
  }
  
  // 检查是否为真正的数组
  if (Array.isArray(data)) {
    return data.forEach(callback);
  }
  
  // 检查是否为类数组对象（如NodeList）
  if (data.length !== undefined && typeof data !== 'string') {
    for (let i = 0; i < data.length; i++) {
      callback(data[i], i, data);
    }
    return;
  }
  
  // 如果是普通对象，尝试获取其属性值
  if (typeof data === 'object') {
    Object.keys(data).forEach((key, index) => {
      callback(data[key], index, data);
    });
  }
}

/**
 * 安全地检查DOM节点
 * @param {*} node - 要检查的节点
 * @returns {boolean} 是否为有效DOM节点
 */
export function isDOMNode(node) {
  return node && typeof node === 'object' && node.nodeType && node.nodeName;
}

/**
 * 安全地访问parent节点
 * @param {Node} node - 当前节点
 * @returns {Node|null} 父节点或null
 */
export function safeGetParentNode(node) {
  if (!node) {
    return null;
  }
  
  // 检查node是否确实有parentNode属性且不为null
  if (node.parentNode && node.parentNode !== null) {
    return node.parentNode;
  }
  
  return null;
}

/**
 * 安全地访问对象属性
 * @param {Object} obj - 对象
 * @param {string} path - 属性路径，如 'a.b.c'
 * @param {*} defaultValue - 默认值
 * @returns {*} 属性值或默认值
 */
export function safeGet(obj, path, defaultValue = null) {
  if (!obj || typeof obj !== 'object') {
    return defaultValue;
  }
  
  const keys = path.split('.');
  let result = obj;
  
  for (const key of keys) {
    if (result === null || result === undefined) {
      return defaultValue;
    }
    result = result[key];
  }
  
  return result !== undefined ? result : defaultValue;
}

/**
 * 检查数据是否为有效的数组
 * @param {*} data - 要检查的数据
 * @returns {boolean} 是否为有效数组
 */
export function isValidArray(data) {
  return Array.isArray(data) && data.length >= 0;
}

/**
 * 将可能为null/undefined的数据转换为安全的数组
 * @param {*} data - 要转换的数据
 * @returns {Array} 安全的数组
 */
export function ensureArray(data) {
  if (Array.isArray(data)) {
    return data;
  }
  
  if (data === null || data === undefined) {
    return [];
  }
  
  // 如果是单个对象，将其包装在数组中
  return [data];
}