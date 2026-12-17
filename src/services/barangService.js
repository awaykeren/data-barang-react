import api from './api';

// Mengambil semua data barang
export const getBarang = () => {
    return api.get('/barang');
};

// Mengambil detail barang
export const getBarangById = (id) => {
    return api.get(`/barang/${id}`);
};

// Menambahkan barang
export const tambahBarang = (data) => {
    return api.post('/barang', data);
};

// Mengubah barang
export const updateBarang = (id, data) => {
    return api.put(`/barang/${id}`, data);
};

// Menghapus barang
export const hapusBarang = (id) => {
    return api.delete(`/barang/${id}`);
};
