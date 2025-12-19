// src/utils/authDebugger.js
// 认证调试工具

class AuthDebugger {
  static logPrefix = '[Auth Debug]';
  
  static log(message, data = null) {
    if (process.env.NODE_ENV === 'development') {
      console.group(`${this.logPrefix} ${message}`);
      if (data) {
        console.log(data);
      }
      console.trace();
      console.groupEnd();
    }
  }
  
  static logTokenInfo(token) {
    if (!token) {
      this.log('Token', 'Token is null or undefined');
      return;
    }
    
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        this.log('Token Format Error', 'Invalid JWT format');
        return;
      }
      
      const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
      const expiryTime = new Date(payload.exp * 1000);
      const currentTime = new Date();
      const timeUntilExpiry = expiryTime - currentTime;
      
      this.log('Token Info', {
        isValid: parts.length === 3,
        expiry: expiryTime,
        currentTime: currentTime,
        timeUntilExpiry: `${Math.floor(timeUntilExpiry / 1000)} seconds`,
        payload: payload
      });
    } catch (error) {
      this.log('Token Decode Error', error.message);
    }
  }
  
  static logRequestInfo(url, headers, data) {
    this.log('Request Info', {
      url,
      headers: { ...headers }, // 复制headers对象以避免修改原对象
      hasAuthHeader: !!headers.Authorization,
      data: data ? 'Present' : 'None'
    });
  }
}

export default AuthDebugger;