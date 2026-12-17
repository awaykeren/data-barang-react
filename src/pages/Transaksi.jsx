import { useCallback, useEffect, useState } from 'react';

import { getBarang } from '../services/barangService';
import { getTransaksi, tambahTransaksi } from '../services/transaksiService';
import Pagination from '../components/Pagination';
import { useToast } from '../contexts/ToastContext';
import { getErrorMessage } from '../utils/errorMessage';
import { formatAngka, formatTanggal, hariIni } from '../utils/format';

const formKosong = () => ({
    barang_id: '',
    jenis: 'masuk',
    jumlah: '',
    tanggal: hariIni(),
    keterangan: ''
});

function Transaksi() {

    const toast = useToast();

    // Riwayat transaksi
    const [data, setData] = useState([]);
    const [meta, setMeta] = useState(null);
    const [page, setPage] = useState(1);
    const [jenisFilter, setJenisFilter] = useState('');
    const [loading, setLoading] = useState(false);

    // Pilihan barang untuk form (beserta stoknya)
    const [barang, setBarang] = useState([]);

    // Form
    const [form, setForm] = useState(formKosong);
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);

    const loadTransaksi = useCallback(async () => {
        setLoading(true);
        try {
            const response = await getTransaksi({
                page,
                jenis: jenisFilter || undefined
            });
            setData(response.data.data);
            setMeta(response.data.meta);
        } catch (err) {
            toast.error(getErrorMessage(err, 'Gagal mengambil riwayat transaksi'));
        } finally {
            setLoading(false);
        }
    }, [page, jenisFilter, toast]);

    // Semua barang diurutkan nama, untuk dropdown.
    // Cukup untuk data contoh; kalau barangnya ribuan, pakai kotak pencarian.
    const loadBarang = useCallback(async () => {
        try {
            const response = await getBarang({
                per_page: 100,
                sort: 'nama',
                dir: 'asc'
            });
            setBarang(response.data.data);
        } catch (err) {
            toast.error(getErrorMessage(err, 'Gagal mengambil daftar barang'));
        }
    }, [toast]);

    useEffect(() => {
        loadTransaksi();
    }, [loadTransaksi]);

    useEffect(() => {
        loadBarang();
    }, [loadBarang]);

    const barangDipilih = barang.find((b) => String(b.id) === String(form.barang_id));

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm({ ...form, [name]: value });
        if (errors[name]) {
            setErrors({ ...errors, [name]: undefined });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setErrors({});

        try {
            const response = await tambahTransaksi({
                ...form,
                jumlah: Number(form.jumlah) || null,
                keterangan: form.keterangan || null
            });

            toast.success(response.data.message);

            // Barang dan jenis tetap, supaya mudah mencatat beberapa kali
            setForm({ ...formKosong(), barang_id: form.barang_id, jenis: form.jenis });

            // Stok barang berubah, jadi daftar barang dan riwayat dimuat ulang
            setPage(1);
            await Promise.all([loadBarang(), loadTransaksi()]);

        } catch (err) {
            if (err.response?.status === 422) {
                setErrors(err.response.data.errors ?? {});
                toast.error(err.response.data.message);
            } else {
                toast.error(getErrorMessage(err, 'Gagal mencatat transaksi'));
            }
        } finally {
            setSaving(false);
        }
    };

    const invalid = (name) => (errors[name] ? 'is-invalid' : '');
    const feedback = (name) => errors[name] && (
        <div className="invalid-feedback">{errors[name][0]}</div>
    );

    return (
        <div className="container py-4">

            <h2 className="mb-4">Transaksi Barang</h2>

            {/* Form transaksi */}
            <div className="card shadow-sm mb-4">
                <div className="card-header bg-primary text-white">
                    <h5 className="mb-0">Catat Barang Masuk / Keluar</h5>
                </div>
                <div className="card-body">
                    <form onSubmit={handleSubmit} noValidate>
                        <div className="row">

                            <div className="col-md-4 mb-3">
                                <label className="form-label" htmlFor="barang_id">Barang</label>
                                <select
                                    id="barang_id"
                                    name="barang_id"
                                    className={`form-select ${invalid('barang_id')}`}
                                    value={form.barang_id}
                                    onChange={handleChange}
                                >
                                    <option value="">Pilih barang...</option>
                                    {barang.map((b) => (
                                        <option key={b.id} value={b.id}>
                                            {b.kode} - {b.nama} (stok {b.stok})
                                        </option>
                                    ))}
                                </select>
                                {feedback('barang_id')}
                            </div>

                            <div className="col-md-3 mb-3">
                                <span className="form-label d-block">Jenis</span>
                                <div className="btn-group w-100" role="group">
                                    {['masuk', 'keluar'].map((jenis) => (
                                        <label
                                            key={jenis}
                                            className={`btn ${form.jenis === jenis
                                                ? (jenis === 'masuk' ? 'btn-success' : 'btn-danger')
                                                : 'btn-outline-secondary'}`}
                                        >
                                            <input
                                                type="radio"
                                                className="visually-hidden"
                                                name="jenis"
                                                value={jenis}
                                                checked={form.jenis === jenis}
                                                onChange={handleChange}
                                            />
                                            {jenis === 'masuk' ? 'Masuk' : 'Keluar'}
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="col-md-2 mb-3">
                                <label className="form-label" htmlFor="jumlah">Jumlah</label>
                                <input
                                    id="jumlah"
                                    type="number"
                                    min="1"
                                    name="jumlah"
                                    className={`form-control ${invalid('jumlah')}`}
                                    value={form.jumlah}
                                    onChange={handleChange}
                                />
                                {feedback('jumlah')}
                            </div>

                            <div className="col-md-3 mb-3">
                                <label className="form-label" htmlFor="tanggal">Tanggal</label>
                                <input
                                    id="tanggal"
                                    type="date"
                                    name="tanggal"
                                    max={hariIni()}
                                    className={`form-control ${invalid('tanggal')}`}
                                    value={form.tanggal}
                                    onChange={handleChange}
                                />
                                {feedback('tanggal')}
                            </div>

                            <div className="col-md-9 mb-3">
                                <label className="form-label" htmlFor="keterangan">
                                    Keterangan <small className="text-muted">(opsional)</small>
                                </label>
                                <input
                                    id="keterangan"
                                    name="keterangan"
                                    className={`form-control ${invalid('keterangan')}`}
                                    value={form.keterangan}
                                    onChange={handleChange}
                                    placeholder="Contoh: pembelian dari pemasok, pemakaian divisi keuangan"
                                />
                                {feedback('keterangan')}
                            </div>

                            <div className="col-md-3 mb-3 d-flex align-items-end">
                                <button
                                    type="submit"
                                    className="btn btn-primary w-100"
                                    disabled={saving}
                                >
                                    {saving ? 'Menyimpan...' : 'Simpan Transaksi'}
                                </button>
                            </div>
                        </div>

                        {barangDipilih && form.jumlah > 0 && (
                            <small className="text-muted">
                                Stok {barangDipilih.nama}: {barangDipilih.stok} →{' '}
                                <strong>
                                    {form.jenis === 'masuk'
                                        ? barangDipilih.stok + Number(form.jumlah)
                                        : barangDipilih.stok - Number(form.jumlah)}
                                </strong>
                            </small>
                        )}
                    </form>
                </div>
            </div>

            {/* Riwayat transaksi */}
            <div className="card shadow-sm">
                <div className="card-header bg-white d-flex flex-wrap gap-2
                    justify-content-between align-items-center">
                    <h5 className="mb-0">Riwayat Transaksi</h5>
                    <select
                        className="form-select"
                        style={{ width: 'auto' }}
                        value={jenisFilter}
                        onChange={(e) => {
                            setJenisFilter(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">Semua jenis</option>
                        <option value="masuk">Barang masuk</option>
                        <option value="keluar">Barang keluar</option>
                    </select>
                </div>

                <div className="card-body">
                    {loading ? (
                        <div className="text-center p-4">
                            <div className="spinner-border text-primary"></div>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-bordered table-striped">
                                <thead className="table-primary">
                                    <tr>
                                        <th>Tanggal</th>
                                        <th>Barang</th>
                                        <th>Jenis</th>
                                        <th className="text-end">Jumlah</th>
                                        <th className="text-end">Stok Sesudah</th>
                                        <th>Keterangan</th>
                                        <th>Dicatat Oleh</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.length === 0 ? (
                                        <tr>
                                            <td colSpan="7" className="text-center">
                                                Belum ada transaksi
                                            </td>
                                        </tr>
                                    ) : data.map((t) => (
                                        <tr key={t.id}>
                                            <td className="text-nowrap">{formatTanggal(t.tanggal)}</td>
                                            <td>
                                                <small className="text-muted">{t.barang?.kode}</small>{' '}
                                                {t.barang?.nama}
                                            </td>
                                            <td>
                                                <span className={`badge ${t.jenis === 'masuk' ? 'bg-success' : 'bg-danger'}`}>
                                                    {t.jenis === 'masuk' ? 'Masuk' : 'Keluar'}
                                                </span>
                                            </td>
                                            <td className="text-end">
                                                {t.jenis === 'masuk' ? '+' : '-'}{formatAngka(t.jumlah)}
                                            </td>
                                            <td className="text-end">{formatAngka(t.stok_sesudah)}</td>
                                            <td>{t.keterangan ?? <span className="text-muted">-</span>}</td>
                                            <td>{t.user?.name ?? <span className="text-muted">-</span>}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <Pagination meta={meta} onPageChange={setPage} />
                </div>
            </div>
        </div>
    );
}

export default Transaksi;
