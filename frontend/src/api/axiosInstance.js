import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true // send cookies
});

// Setup interceptors in a separate function to avoid circular dependency with AuthContext if needed, 
// or export a setup function. For simplicity, we define basic interceptors here.

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// We will handle response interceptor for 401 refresh inside AuthContext or App initialization 
// to have access to the refresh token function.

export default api;
