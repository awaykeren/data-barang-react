import api from './api';

// Riwayat transaksi
// params: { jenis, barang_id, page, per_page }
export const getTransaksi = (params = {}) => {
    return api.get('/transaksi', { params });
};

// Mencatat barang masuk atau keluar
// data: { barang_id, jenis, jumlah, tanggal, keterangan }
export const tambahTransaksi = (data) => {
    return api.post('/transaksi', data);
};
