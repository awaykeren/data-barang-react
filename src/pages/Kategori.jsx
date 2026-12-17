import { useCallback, useEffect, useState } from 'react';

import {
    getKategori,
    tambahKategori,
    updateKategori,
    hapusKategori
} from '../services/kategoriService';

import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';
import { getErrorMessage } from '../utils/errorMessage';

function Kategori() {

    const toast = useToast();
    const { isAdmin } = useAuth();

    const [data, setData] = useState([]);
    const [nama, setNama] = useState('');
    const [editId, setEditId] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    const loadKategori = useCallback(async () => {
        setLoading(true);
        try {
            const response = await getKategori();
            setData(response.data.data);
        } catch (err) {
            toast.error(getErrorMessage(err, 'Gagal mengambil data kategori'));
        } finally {
            setLoading(false);
        }
    }, [toast]);

    useEffect(() => {
        loadKategori();
    }, [loadKategori]);

    const resetForm = () => {
        setNama('');
        setEditId(null);
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError('');

        try {
            const response = editId
                ? await updateKategori(editId, { nama })
                : await tambahKategori({ nama });

            toast.success(response.data.message);
            resetForm();
            await loadKategori();

        } catch (err) {
            if (err.response?.status === 422) {
                setError(err.response.data.errors.nama?.[0] ?? 'Data tidak valid');
            } else {
                toast.error(getErrorMessage(err, 'Gagal menyimpan kategori'));
            }
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (item) => {
        setEditId(item.id);
        setNama(item.nama);
        setError('');
    };

    const handleDelete = async (item) => {
        const pesan = item.barang_count > 0
            ? `Hapus kategori "${item.nama}"? ${item.barang_count} barang di dalamnya akan menjadi tanpa kategori.`
            : `Hapus kategori "${item.nama}"?`;

        if (!window.confirm(pesan)) return;

        try {
            const response = await hapusKategori(item.id);
            toast.success(response.data.message);
            if (editId === item.id) resetForm();
            await loadKategori();
        } catch (err) {
            toast.error(getErrorMessage(err, 'Gagal menghapus kategori'));
        }
    };

    return (
        <div className="container py-4">

            <h2 className="mb-4">Kategori Barang</h2>

            <div className="row g-4">

                {/* Form kategori, hanya untuk admin */}
                {isAdmin && (
                    <div className="col-md-4">
                        <div className="card shadow-sm">
                            <div className="card-header bg-primary text-white">
                                <h5 className="mb-0">
                                    {editId ? 'Edit Kategori' : 'Tambah Kategori'}
                                </h5>
                            </div>
                            <div className="card-body">
                                <form onSubmit={handleSubmit} noValidate>
                                    <div className="mb-3">
                                        <label className="form-label" htmlFor="nama">
                                            Nama Kategori
                                        </label>
                                        <input
                                            id="nama"
                                            className={`form-control ${error ? 'is-invalid' : ''}`}
                                            value={nama}
                                            onChange={(e) => {
                                                setNama(e.target.value);
                                                setError('');
                                            }}
                                        />
                                        {error && (
                                            <div className="invalid-feedback">{error}</div>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    className="btn btn-primary me-2"
                                    disabled={saving}
                                >
                                    {saving ? 'Menyimpan...' : 'Simpan'}
                                </button>

                                {editId && (
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={resetForm}
                                    >
                                        Batal
                                    </button>
                                )}
                            </form>
                        </div>
                    </div>
                </div>

                )}

                {/* Tabel kategori */}
                <div className={isAdmin ? 'col-md-8' : 'col-12'}>
                    <div className="card shadow-sm">
                        <div className="card-body">
                            {loading ? (
                                <div className="text-center p-4">
                                    <div className="spinner-border text-primary"></div>
                                </div>
                            ) : (
                                <table className="table table-bordered table-striped mb-0">
                                    <thead className="table-primary">
                                        <tr>
                                            <th>Nama Kategori</th>
                                            <th className="text-end">Jumlah Barang</th>
                                            {isAdmin && <th style={{ width: '150px' }}>Aksi</th>}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {data.length === 0 ? (
                                            <tr>
                                                <td colSpan={isAdmin ? 3 : 2} className="text-center">
                                                    Belum ada kategori
                                                </td>
                                            </tr>
                                        ) : data.map((item) => (
                                            <tr key={item.id}>
                                                <td>{item.nama}</td>
                                                <td className="text-end">{item.barang_count}</td>
                                                {isAdmin && (
                                                    <td>
                                                        <button
                                                            className="btn btn-warning btn-sm me-2"
                                                            onClick={() => handleEdit(item)}
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            className="btn btn-danger btn-sm"
                                                            onClick={() => handleDelete(item)}
                                                        >
                                                            Hapus
                                                        </button>
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}

export default Kategori;
