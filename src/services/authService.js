import api from './api';

// Login
export const loginAPI = (credentials) => {
    return api.post('/auth/login', credentials);
};

// Mengambil data pengguna
export const getUserAPI = () => {
    return api.get('/auth/me');
};

// Logout
export const logoutAPI = () => {
    return api.post('/auth/logout');
};

// Refresh token
export const refreshAPI = () => {
    return api.post('/auth/refresh');
};
