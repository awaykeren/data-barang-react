import api from './api';

// Mengambil data barang
// params: { search, page, per_page, sort, dir, kategori_id }
export const getBarang = (params = {}) => {
    return api.get('/barang', { params });
};

// Mengambil detail barang
export const getBarangById = (id) => {
    return api.get(`/barang/${id}`);
};

// Mengubah objek biasa menjadi FormData supaya file foto bisa ikut dikirim.
// Nilai null/undefined dilewati.
const toFormData = (data) => {
    const formData = new FormData();

    Object.entries(data).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
            formData.append(key, value);
        }
    });

    return formData;
};

// Menambahkan barang (boleh dengan foto)
export const tambahBarang = (data) => {
    return api.post('/barang', toFormData(data));
};

// Mengubah barang (boleh dengan foto)
// PHP tidak membaca file dari request PUT, jadi dikirim sebagai POST
// dengan _method=PUT. Laravel tetap menganggapnya PUT.
export const updateBarang = (id, data) => {
    const formData = toFormData(data);
    formData.append('_method', 'PUT');

    return api.post(`/barang/${id}`, formData);
};

// Menghapus barang
export const hapusBarang = (id) => {
    return api.delete(`/barang/${id}`);
};
