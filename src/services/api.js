import axios from 'axios';

const BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
    baseURL: BASE_URL,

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

// ---------------------------------------------------------------
// Refresh token otomatis
// ---------------------------------------------------------------
// Token JWT punya masa berlaku (bawaan 60 menit). Kalau sudah habis,
// API membalas 401. Daripada langsung logout, token lama ditukar
// dengan token baru lewat /auth/refresh, lalu request diulang.

// Kalau beberapa request gagal bersamaan, semuanya menunggu
// satu proses refresh yang sama (token lama hanya bisa dipakai sekali).
let refreshPromise = null;

const refreshToken = () => {

    if (!refreshPromise) {

        const tokenLama = sessionStorage.getItem('access_token');

        // Pakai axios biasa (bukan "api"), supaya tidak masuk interceptor ini lagi
        refreshPromise = axios
            .post(`${BASE_URL}/auth/refresh`, null, {
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${tokenLama}`
                }
            })
            .then((response) => {
                const tokenBaru = response.data.access_token;
                sessionStorage.setItem('access_token', tokenBaru);
                return tokenBaru;
            })
            .finally(() => {
                refreshPromise = null;
            });
    }

    return refreshPromise;
};

api.interceptors.response.use(

    // Respons sukses: diteruskan apa adanya
    (response) => response,

    async (error) => {

        const original = error.config;
        const isLogin = original?.url === '/auth/login';
        const punyaToken = !!sessionStorage.getItem('access_token');

        // Hanya untuk 401, belum pernah dicoba ulang, dan bukan request login
        if (
            error.response?.status === 401 &&
            original &&
            !original._retry &&
            !isLogin &&
            punyaToken
        ) {
            original._retry = true;

            try {
                await refreshToken();

                // Ulangi request yang tadi gagal.
                // Interceptor request di atas memasang token yang baru.
                return api(original);

            } catch {
                // Refresh juga gagal: sesi benar-benar habis
                sessionStorage.removeItem('access_token');
                window.dispatchEvent(new Event('auth:expired'));
            }
        }

        return Promise.reject(error);
    }
);

export default api;
