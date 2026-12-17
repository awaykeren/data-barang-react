
import { useState, useEffect } from 'react';

import {
    getBarang,
    tambahBarang,
    updateBarang,
    hapusBarang
} from '../services/barangService';

import BarangTable from '../components/BarangTable';
import BarangForm from '../components/BarangForm';

function Barang() {

    // State data barang
    const [data, setData] = useState([]);

    // State form
    const [form, setForm] = useState({
        kode: '',
        nama: '',
        harga: '',
        stok: ''
    });

    // State edit
    const [editId, setEditId] = useState(null);

    // State loading dan saving
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    // State pesan
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    // Mengambil data dari API
    const loadBarang = async () => {

        setLoading(true);
        setError('');

        try {
            const response = await getBarang();

            setData(response.data.data);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                'Gagal mengambil data barang. Periksa koneksi API.'
            );

        } finally {

            setLoading(false);

        }
    };

    // Dipanggil saat halaman pertama dibuka
    useEffect(() => {
        loadBarang();
    }, []);

    // Mengubah nilai input
    const handleChange = (e) => {

        const { name, value } = e.target;

        setForm({
            ...form,
            [name]: value
        });
    };

    // Reset form
    const resetForm = () => {

        setForm({
            kode: '',
            nama: '',
            harga: '',
            stok: ''
        });

        setEditId(null);
    };

    // Menambah atau mengubah barang
    const handleSubmit = async (e) => {

        e.preventDefault();

        setSaving(true);
        setError('');
        setMessage('');

        const payload = {
            ...form,
            harga: Number(form.harga),
            stok: Number(form.stok)
        };

        try {

            if (editId) {

                await updateBarang(editId, payload);

                setMessage('Barang berhasil diperbarui');

            } else {

                await tambahBarang(payload);

                setMessage('Barang berhasil ditambahkan');

            }

            resetForm();

            await loadBarang();

        } catch (err) {

            if (err.response?.status === 422) {

                const errors = err.response.data.errors;

                setError(
                    Object.values(errors).flat().join(', ')
                );

            } else {

                setError(
                    err.response?.data?.message ||
                    'Terjadi kesalahan saat menyimpan data'
                );

            }

        } finally {

            setSaving(false);

        }
    };

    // Memilih barang untuk diedit
    const handleEdit = (item) => {

        setEditId(item.id);

        setForm({
            kode: item.kode,
            nama: item.nama,
            harga: item.harga,
            stok: item.stok
        });

        setMessage('');
        setError('');

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    // Menghapus barang
    const handleDelete = async (id) => {

        const konfirmasi = window.confirm(
            'Yakin ingin menghapus barang ini?'
        );

        if (!konfirmasi) return;

        setError('');
        setMessage('');

        try {

            await hapusBarang(id);

            setMessage('Barang berhasil dihapus');

            await loadBarang();

        } catch (err) {

            setError(
                err.response?.data?.message ||
                'Gagal menghapus barang'
            );

        }
    };

    return (
        <div className="container py-4">

            <h2 className="mb-4">
                Manajemen Data Barang
            </h2>

            {/* Pesan berhasil */}
            {message && (
                <div className="alert alert-success">
                    {message}
                </div>
            )}

            {/* Pesan error */}
            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            {/* Form barang */}
            <BarangForm
                form={form}
                onChange={handleChange}
                onSubmit={handleSubmit}
                isEdit={editId !== null}
                saving={saving}
                onCancel={resetForm}
            />

            {/* Tabel barang */}
            <BarangTable
                data={data}
                loading={loading}
                onEdit={handleEdit}
                onDelete={handleDelete}
            />

        </div>
    );
}

export default Barang;
