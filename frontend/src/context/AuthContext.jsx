import React, { createContext, useContext, useReducer, useEffect } from 'react';
import api from '../api/axiosInstance';

const AuthContext = createContext();

const initialState = {
  user: null,
  accessToken: localStorage.getItem('accessToken') || null,
  isAuthenticated: false,
  loading: true,
};

function authReducer(state, action) {
  switch (action.type) {
    case 'LOGIN':
      return {
        ...state,
        user: action.payload.user,
        accessToken: action.payload.accessToken,
        isAuthenticated: true,
        loading: false,
      };
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        accessToken: null,
        isAuthenticated: false,
        loading: false,
      };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        if (!state.accessToken) {
          // Try silent refresh
          const res = await api.post('/auth/refresh');
          const { accessToken } = res.data.data;
          localStorage.setItem('accessToken', accessToken);
          
          // Fetch user profile
          const userRes = await api.get('/users/me', {
            headers: { Authorization: `Bearer ${accessToken}` }
          });
          
          dispatch({ type: 'LOGIN', payload: { user: userRes.data.data, accessToken } });
        } else {
          // Fetch user profile with existing token
          const userRes = await api.get('/users/me');
          dispatch({ type: 'LOGIN', payload: { user: userRes.data.data, accessToken: state.accessToken } });
        }
      } catch (error) {
        console.error('Auth initialization failed', error);
        localStorage.removeItem('accessToken');
        dispatch({ type: 'LOGOUT' });
      }
    };

    initializeAuth();
  }, []); // Run once on mount

  // Response interceptor for refresh token
  useEffect(() => {
    const interceptor = api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && !originalRequest._retry && originalRequest.url !== '/auth/refresh') {
          originalRequest._retry = true;
          try {
            const res = await api.post('/auth/refresh');
            const { accessToken } = res.data.data;
            localStorage.setItem('accessToken', accessToken);
            dispatch({ type: 'LOGIN', payload: { user: state.user, accessToken } });
            
            originalRequest.headers['Authorization'] = `Bearer ${accessToken}`;
            return api(originalRequest);
          } catch (refreshError) {
            localStorage.removeItem('accessToken');
            dispatch({ type: 'LOGOUT' });
            return Promise.reject(refreshError);
          }
        }
        return Promise.reject(error);
      }
    );

    return () => api.interceptors.response.eject(interceptor);
  }, [state.user]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { user, accessToken } = res.data.data;
    localStorage.setItem('accessToken', accessToken);
    dispatch({ type: 'LOGIN', payload: { user, accessToken } });
  };

  const register = async (name, email, password) => {
    const res = await api.post('/auth/register', { name, email, password });
    const { user, accessToken } = res.data.data;
    localStorage.setItem('accessToken', accessToken);
    dispatch({ type: 'LOGIN', payload: { user, accessToken } });
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      console.error(e);
    } finally {
      localStorage.removeItem('accessToken');
      dispatch({ type: 'LOGOUT' });
    }
  };

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
