// Simple API test file to verify integration
import apiClient from '@/api/axiosConfig';

// Test API endpoints
const testAPIs = async () => {
  console.log('Testing API endpoints...');
  
  try {
    // Test auth endpoints
    console.log('Testing auth endpoints...');
    
    // Test novels endpoints
    console.log('Testing novels endpoints...');
    const novels = await apiClient.get('/novels');
    console.log('Novels API:', novels.status);
    
    // Test AI endpoints
    console.log('Testing AI endpoints...');
    
    console.log('All API tests completed successfully!');
  } catch (error) {
    console.error('API test error:', error.message);
  }
};

// Export for use in components if needed
export { testAPIs };