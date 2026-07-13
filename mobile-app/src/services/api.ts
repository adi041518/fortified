import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'http://localhost:8090/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access - token expired
      AsyncStorage.removeItem('token');
      // You might want to navigate to login screen here
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: { phone: string; password: string }) => api.post('/auth/login', data),
  sendOTP: (data: { phone: string }) => api.post('/auth/send-otp', data),
  verifyOTP: (data: { phone: string; code: string }) => api.post('/auth/verify-otp', data),
};

// User API
export const userApi = {
  getProfile: () => api.get('/user/profile'),
  updateProfile: (data: any) => api.put('/user/profile', data),
  verifyKYC: (data: { id_type: string; id_number: string }) => api.post('/user/kyc', data),
};

// Truck API
export const truckApi = {
  register: (data: any) => api.post('/trucks', data),
  updateLocation: (id: string, data: { latitude: number; longitude: number }) => 
    api.put(`/trucks/${id}/location`, data),
  updateStatus: (id: string, data: { status: string }) => 
    api.put(`/trucks/${id}/status`, data),
  getMyTrucks: () => api.get('/trucks/my'),
};

// Load API
export const loadApi = {
  post: (data: any) => api.post('/loads', data),
  getActive: () => api.get('/loads/active'),
  getMy: () => api.get('/loads/my'),
  getMatches: (id: string, maxDistance?: number) => {
    const params: any = {};
    if (maxDistance) params.max_distance = maxDistance;
    return api.get(`/loads/${id}/matches`, { params });
  },
};

export default api;