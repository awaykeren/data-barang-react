import api from './api';

// Semua kategori (beserta barang_count)
export const getKategori = () => {
    return api.get('/kategori');
};

export const tambahKategori = (data) => {
    return api.post('/kategori', data);
};

export const updateKategori = (id, data) => {
    return api.put(`/kategori/${id}`, data);
};

export const hapusKategori = (id) => {
    return api.delete(`/kategori/${id}`);
};
