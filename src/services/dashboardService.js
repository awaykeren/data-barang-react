import api from './api';

// Semua angka untuk halaman dashboard
export const getDashboard = () => {
    return api.get('/dashboard');
};
