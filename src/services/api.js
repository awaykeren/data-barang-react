import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8000/api',

    // Content-Type sengaja tidak diatur di sini.
    // Axios mengisinya sendiri: application/json untuk objek biasa,
    // multipart/form-data untuk FormData (upload file).
    headers: {
        'Accept': 'application/json'
    }
});

// Menambahkan JWT ke setiap request
api.interceptors.request.use((config) => {

    const token = sessionStorage.getItem('access_token');

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

export default api;
