// Debug utilities for API requests
const debugLog = (message, data = null) => {
  if (process.env.NODE_ENV === 'development') {
    console.group(`🔍 [API Debug] ${message}`);
    if (data) {
      console.log('Data:', data);
    }
    console.trace('Call Stack');
    console.groupEnd();
  }
};

const requestDebugger = {
  logRequest: (method, url, data) => {
    debugLog(`REQUEST: ${method} ${url}`, {
      timestamp: new Date().toISOString(),
      data
    });
  },
  
  logResponse: (url, response) => {
    debugLog(`RESPONSE: ${url}`, {
      timestamp: new Date().toISOString(),
      status: response.status,
      data: response.data
    });
  },
  
  logError: (url, error) => {
    debugLog(`ERROR: ${url}`, {
      timestamp: new Date().toISOString(),
      error: error.message || error,
      response: error.response ? {
        status: error.response.status,
        data: error.response.data
      } : null
    });
  }
};

export { debugLog, requestDebugger };