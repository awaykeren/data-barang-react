import { useState, useEffect, useCallback } from 'react';

import {
    getBarang,
    tambahBarang,
    updateBarang,
    hapusBarang
} from '../services/barangService';
import { getKategori } from '../services/kategoriService';

import BarangTable from '../components/BarangTable';
import BarangForm from '../components/BarangForm';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';
import { getErrorMessage } from '../utils/errorMessage';

const FORM_KOSONG = {
    kategori_id: '',
    kode: '',
    nama: '',
    harga: '',
    stok: '',
    foto: null,        // File baru yang dipilih
    foto_url: null,    // Foto yang sudah tersimpan (saat edit)
    hapus_foto: false
};

function Barang() {

    const toast = useToast();
    const { isAdmin } = useAuth();

    // State data barang
    const [data, setData] = useState([]);

    // State form
    const [form, setForm] = useState(FORM_KOSONG);

    // State edit
    const [editId, setEditId] = useState(null);

    // State loading dan saving
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    // Penanda input file, dinaikkan setiap form direset
    const [fileKey, setFileKey] = useState(0);

    // Error validasi per kolom dari API (status 422)
    // contoh: { kode: ['Kode barang sudah dipakai.'] }
    const [errors, setErrors] = useState({});

    // State pencarian
    // search: isi kotak pencarian (berubah tiap ketikan)
    // keyword: kata kunci yang benar-benar dikirim ke API
    const [search, setSearch] = useState('');
    const [keyword, setKeyword] = useState('');

    // State pagination
    // meta: info halaman dari API (current_page, last_page, total, ...)
    const [page, setPage] = useState(1);
    const [meta, setMeta] = useState(null);

    // Daftar kategori (untuk dropdown) dan filter kategori yang dipilih
    const [kategori, setKategori] = useState([]);
    const [kategoriFilter, setKategoriFilter] = useState('');

    // State urutan kolom
    // Bawaan: barang terbaru di atas
    const [sort, setSort] = useState({
        column: 'created_at',
        dir: 'desc'
    });

    // Mengambil data dari API
    // useCallback: fungsi dibuat ulang hanya saat parameter berubah
    const loadBarang = useCallback(async () => {

        setLoading(true);

        try {
            const response = await getBarang({
                search: keyword,
                page,
                sort: sort.column,
                dir: sort.dir,
                // undefined = parameter tidak dikirim ke API
                kategori_id: kategoriFilter || undefined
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

            toast.error(
                getErrorMessage(err, 'Gagal mengambil data barang')
            );

        } finally {

            setLoading(false);

        }
    }, [keyword, page, sort, kategoriFilter, toast]);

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

    // Daftar kategori cukup diambil sekali saat halaman dibuka
    useEffect(() => {
        getKategori()
            .then((response) => setKategori(response.data.data))
            .catch(() => toast.error('Gagal mengambil daftar kategori'));
    }, [toast]);

    // Dipanggil saat halaman dibuka dan saat parameter berubah
    useEffect(() => {
        loadBarang();
    }, [loadBarang]);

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

    // Ganti filter kategori: kembali ke halaman 1
    const handleKategoriFilter = (value) => {
        setKategoriFilter(value);
        setPage(1);
    };

    // Mengubah nilai input
    // Input file diambil dari files[0], checkbox dari checked
    const handleChange = (e) => {

        const { name, type, value, checked, files } = e.target;

        let nilai = value;
        if (type === 'file') nilai = files[0] ?? null;
        if (type === 'checkbox') nilai = checked;

        setForm({
            ...form,
            [name]: nilai
        });

        // Hapus pesan error kolom ini begitu diubah
        if (errors[name]) {
            setErrors({ ...errors, [name]: undefined });
        }
    };

    // Reset form
    const resetForm = () => {
        setForm(FORM_KOSONG);
        setEditId(null);
        setErrors({});
        setFileKey((k) => k + 1);
    };

    // Menambah atau mengubah barang
    const handleSubmit = async (e) => {

        e.preventDefault();

        setSaving(true);
        setErrors({});

        // Dikirim sebagai FormData, jadi semua nilai berupa teks.
        // kategori_id '' diubah Laravel menjadi null (tanpa kategori).
        const payload = {
            kategori_id: form.kategori_id,
            kode: form.kode,
            nama: form.nama,
            harga: form.harga,
            stok: form.stok,
            foto: form.foto,
            hapus_foto: form.hapus_foto ? 1 : null
        };

        try {

            const response = editId
                ? await updateBarang(editId, payload)
                : await tambahBarang(payload);

            toast.success(response.data.message);

            resetForm();

            await loadBarang();

        } catch (err) {

            if (err.response?.status === 422) {
                setErrors(err.response.data.errors);
                toast.error('Periksa kembali isian form');
            } else {
                toast.error(
                    getErrorMessage(err, 'Gagal menyimpan barang')
                );
            }

        } finally {

            setSaving(false);

        }
    };

    // Memilih barang untuk diedit
    const handleEdit = (item) => {

        setEditId(item.id);
        setErrors({});
        setFileKey((k) => k + 1);

        setForm({
            kategori_id: item.kategori_id ?? '',
            kode: item.kode,
            nama: item.nama,
            harga: item.harga,
            stok: item.stok,
            foto: null,
            foto_url: item.foto_url,
            hapus_foto: false
        });

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    // Menghapus barang
    const handleDelete = async (item) => {

        const konfirmasi = window.confirm(
            `Yakin ingin menghapus "${item.nama}"?`
        );

        if (!konfirmasi) return;

        try {

            const response = await hapusBarang(item.id);

            toast.success(response.data.message);

            if (editId === item.id) {
                resetForm();
            }

            await loadBarang();

        } catch (err) {

            toast.error(
                getErrorMessage(err, 'Gagal menghapus barang')
            );

        }
    };

    return (
        <div className="container py-4">

            <h2 className="mb-4">
                Manajemen Data Barang
            </h2>

            {/* Form barang, hanya untuk admin */}
            {isAdmin && (
                <BarangForm
                    form={form}
                    errors={errors}
                    kategori={kategori}
                    fileKey={fileKey}
                    onChange={handleChange}
                    onSubmit={handleSubmit}
                    isEdit={editId !== null}
                    saving={saving}
                    onCancel={resetForm}
                />
            )}

            {/* Tabel barang */}
            <BarangTable
                data={data}
                loading={loading}
                search={search}
                onSearch={setSearch}
                kategori={kategori}
                kategoriFilter={kategoriFilter}
                onKategoriFilter={handleKategoriFilter}
                meta={meta}
                onPageChange={setPage}
                sort={sort}
                onSort={handleSort}
                canEdit={isAdmin}
                onEdit={handleEdit}
                onDelete={handleDelete}
            />

        </div>
    );
}

export default Barang;
