
import { useState, useEffect, useCallback } from 'react';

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

    // State pencarian
    // search: isi kotak pencarian (berubah tiap ketikan)
    // keyword: kata kunci yang benar-benar dikirim ke API
    const [search, setSearch] = useState('');
    const [keyword, setKeyword] = useState('');

    // State pagination
    // meta: info halaman dari API (current_page, last_page, total, ...)
    const [page, setPage] = useState(1);
    const [meta, setMeta] = useState(null);

    // State urutan kolom
    // Bawaan: barang terbaru di atas
    const [sort, setSort] = useState({
        column: 'created_at',
        dir: 'desc'
    });

    // Mengambil data dari API
    // useCallback: fungsi dibuat ulang hanya saat parameter pencarian berubah
    const loadBarang = useCallback(async () => {

        setLoading(true);
        setError('');

        try {
            const response = await getBarang({
                search: keyword,
                page,
                sort: sort.column,
                dir: sort.dir
            });

            const { data: items, meta: info } = response.data;

            // Halaman kosong karena datanya habis (misalnya baru dihapus):
            // mundur ke halaman terakhir yang masih ada isinya.
            if (items.length === 0 && page > 1 && info.last_page < page) {
                setPage(info.last_page);
                return;
            }

            setData(items);
            setMeta(info);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                'Gagal mengambil data barang. Periksa koneksi API.'
            );

        } finally {

            setLoading(false);

        }
    }, [keyword, page, sort]);

    // Debounce: tunggu 400 ms setelah berhenti mengetik,
    // baru kata kunci dikirim. Supaya API tidak dipanggil tiap huruf.
    useEffect(() => {
        const timer = setTimeout(() => {
            setKeyword(search.trim());
            // Kata kunci baru: kembali ke halaman 1
            setPage(1);
        }, 400);

        return () => clearTimeout(timer);
    }, [search]);

    // Dipanggil saat halaman dibuka dan saat kata kunci berubah
    useEffect(() => {
        loadBarang();
    }, [loadBarang]);

    // Mengubah nilai input
    const handleChange = (e) => {

        const { name, value } = e.target;

        setForm({
            ...form,
            [name]: value
        });
    };

    // Klik judul kolom:
    // kolom yang sama -> balik arah urutan, kolom lain -> mulai dari asc
    const handleSort = (column) => {

        setSort((prev) => ({
            column,
            dir: prev.column === column && prev.dir === 'asc'
                ? 'desc'
                : 'asc'
        }));

        setPage(1);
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
                search={search}
                onSearch={setSearch}
                meta={meta}
                onPageChange={setPage}
                sort={sort}
                onSort={handleSort}
                onEdit={handleEdit}
                onDelete={handleDelete}
            />

        </div>
    );
}

export default Barang;
