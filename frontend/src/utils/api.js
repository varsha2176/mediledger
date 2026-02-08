import axios from 'axios';
import config from '../config';

// ✅ Create axios instance with config-based URL
const api = axios.create({
  baseURL: config.API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Add response interceptor for better error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ECONNABORTED') {
      console.error('Request timeout - Backend may be down');
    } else if (error.code === 'ERR_NETWORK') {
      console.error('Network error - Check if backend is running at:', config.API_BASE_URL);
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
};

export const manufacturerAPI = {
  addProduct: (productData) => api.post('/manufacturer/products', productData),
  getProducts: () => api.get('/manufacturer/products'),
};

export const distributorAPI = {
  getProducts: () => api.get('/distributor/products'),
  updateTracking: (trackingData) => api.post('/distributor/tracking', trackingData),
};

export const pharmacyAPI = {
  getProducts: () => api.get('/pharmacy/products'),
  addToInventory: (inventoryData) => api.post('/pharmacy/inventory', inventoryData),
  getAlerts: () => api.get('/pharmacy/alerts'),
};

export const consumerAPI = {
  getProducts: () => api.get('/consumer/products'),
};

export const publicAPI = {
  trackProduct: (batchId) => api.get(`/track/${batchId}`),
  getMedicineOptions: () => api.get('/config/medicine-options'),
  getBlockchain: () => api.get('/blockchain/chain'),
  verifyProduct: (batchId) => api.get(`/blockchain/verify/${batchId}`),
  healthCheck: () => api.get('/health'), // ✅ Added health check
};

export default api;