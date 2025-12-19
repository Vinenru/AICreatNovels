// 占位图工具函数

/**
 * 生成小说封面占位图的SVG Data URL
 * @param {Number} width - 图片宽度
 * @param {Number} height - 图片高度
 * @param {String} text - 显示文本，默认为"暂无封面"
 * @returns {String} SVG Data URL
 */
export const generateCoverPlaceholder = (width = 200, height = 267, text = '暂无封面') => {
  const svg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#grad)"/>
      <text 
        x="50%" 
        y="50%" 
        font-family="Arial, sans-serif" 
        font-size="${Math.min(width, height) / 8}" 
        fill="white" 
        text-anchor="middle" 
        dominant-baseline="middle"
        opacity="0.8"
      >
        ${text}
      </text>
    </svg>
  `.trim()
  
  return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`
}

/**
 * 获取小说封面图片URL，如果不存在则返回占位图
 * @param {String} coverImage - 封面图片URL
 * @param {String} cover - 备用封面图片URL
 * @param {Number} width - 占位图宽度
 * @param {Number} height - 占位图高度
 * @returns {String} 封面图片URL或占位图URL
 */
export const getNovelCover = (coverImage, cover, width = 200, height = 267) => {
  if (coverImage && coverImage.trim() !== '') {
    // 如果是相对路径，添加服务器地址
    if (coverImage.startsWith('/uploads/')) {
      return `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'}${coverImage}`
    }
    return coverImage
  }
  
  if (cover && cover.trim() !== '') {
    if (cover.startsWith('/uploads/')) {
      return `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'}${cover}`
    }
    return cover
  }
  
  return generateCoverPlaceholder(width, height)
}

/**
 * 处理图片加载错误，返回占位图
 * @param {Event} event - 错误事件
 * @param {Number} width - 占位图宽度
 * @param {Number} height - 占位图高度
 */
export const handleImageError = (event, width = 200, height = 267) => {
  event.target.src = generateCoverPlaceholder(width, height, '加载失败')
  event.target.onerror = null // 防止无限循环
}

/**
 * 生成用户头像占位图的SVG Data URL
 * @param {Number} size - 头像尺寸（宽高相同）
 * @param {String} text - 显示文本，默认为用户名的首字母
 * @returns {String} SVG Data URL
 */
export const generateAvatarPlaceholder = (size = 100, text = 'U') => {
  const svg = `
    <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="avatarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
        </linearGradient>
      </defs>
      <circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="url(#avatarGrad)"/>
      <text 
        x="50%" 
        y="50%" 
        font-family="Arial, sans-serif" 
        font-size="${size / 2.5}" 
        fill="white" 
        text-anchor="middle" 
        dominant-baseline="middle"
        font-weight="bold"
      >
        ${text.charAt(0).toUpperCase()}
      </text>
    </svg>
  `.trim()
  
  return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`
}

/**
 * 获取用户头像URL，如果不存在则返回占位图
 * @param {String} avatar - 头像URL
 * @param {String} username - 用户名（用于生成占位图）
 * @param {Number} size - 头像尺寸
 * @returns {String} 头像URL或占位图URL
 */
export const getUserAvatar = (avatar, username = '', size = 100) => {
  if (avatar && avatar.trim() !== '') {
    // 如果是 base64 Data URL，直接返回
    if (avatar.startsWith('data:image/')) {
      return avatar
    }
    // 如果是相对路径，添加服务器地址
    if (avatar.startsWith('/uploads/')) {
      return `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'}${avatar}`
    }
    return avatar
  }
  
  // 如果没有头像，生成占位图
  return generateAvatarPlaceholder(size, username || 'U')
}

