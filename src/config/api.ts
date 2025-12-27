import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
// BỎ import notification từ antd ở đây để tránh lỗi Context
import { useAuthStore } from '@/stores/useAuthStore';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message: string; errorCode?: string }>) => {
    const { response } = error;
    
    // Chỉ xử lý logic Auth (401) ở đây
    if (response?.status === 401) {
        useAuthStore.getState().clearAuth();
        // Có thể redirect hoặc window.location.href = '/login'
    }

    // Trả về lỗi để Component tự xử lý hiển thị Notification
    return Promise.reject(error);
  }
);

export default api;