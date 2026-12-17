import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { getDashboard } from '../services/dashboardService';
import { useToast } from '../contexts/ToastContext';
import { getErrorMessage } from '../utils/errorMessage';
import { formatAngka, formatRupiah, formatTanggal } from '../utils/format';

// Kartu angka ringkasan
function StatCard({ label, value, note, color = 'primary' }) {
    return (
        <div className="col-sm-6 col-lg-3">
            <div className={`card shadow-sm border-0 border-start border-4 border-${color} h-100`}>
                <div className="card-body">
                    <div className="text-muted small">{label}</div>
                    <div className="fs-4 fw-semibold">{value}</div>
                    {note && <div className="small text-muted">{note}</div>}
                </div>
            </div>
        </div>
    );
}

// Grafik batang sederhana tanpa library: tinggi batang = persentase dari nilai terbesar
function GrafikTransaksi({ data }) {

    const tertinggi = Math.max(1, ...data.flatMap((d) => [d.masuk, d.keluar]));
    const tinggi = (nilai) => `${(nilai / tertinggi) * 100}%`;

    return (
        <>
            <div className="d-flex align-items-end gap-2" style={{ height: '180px' }}>
                {data.map((d) => (
                    <div key={d.tanggal} className="flex-fill d-flex align-items-end
                        justify-content-center gap-1 h-100">
                        <div
                            className="bg-success rounded-top"
                            style={{ width: '40%', height: tinggi(d.masuk), minHeight: d.masuk ? '2px' : 0 }}
                            title={`Masuk: ${d.masuk}`}
                        />
                        <div
                            className="bg-danger rounded-top"
                            style={{ width: '40%', height: tinggi(d.keluar), minHeight: d.keluar ? '2px' : 0 }}
                            title={`Keluar: ${d.keluar}`}
                        />
                    </div>
                ))}
            </div>

            <div className="d-flex gap-2 border-top pt-1">
                {data.map((d) => (
                    <div key={d.tanggal} className="flex-fill text-center small text-muted">
                        {new Date(`${d.tanggal}T00:00:00`).toLocaleDateString('id-ID', {
                            weekday: 'short',
                            day: 'numeric'
                        })}
                    </div>
                ))}
            </div>

            <div className="small mt-2">
                <span className="badge bg-success me-1">&nbsp;</span> Masuk
                <span className="badge bg-danger ms-3 me-1">&nbsp;</span> Keluar
                <span className="text-muted ms-3">(arahkan kursor ke batang untuk melihat angkanya)</span>
            </div>
        </>
    );
}

function Dashboard() {

    const toast = useToast();
    const [data, setData] = useState(null);

    useEffect(() => {
        getDashboard()
            .then((response) => setData(response.data.data))
            .catch((err) => toast.error(getErrorMessage(err, 'Gagal mengambil data dashboard')));
    }, [toast]);

    if (!data) {
        return (
            <div className="text-center p-5">
                <div className="spinner-border text-primary"></div>
            </div>
        );
    }

    const { ringkasan } = data;
    const maksKategori = Math.max(1, ...data.barang_per_kategori.map((k) => k.jumlah));

    return (
        <div className="container py-4">

            <h2 className="mb-4">Dashboard</h2>

            {/* Kartu ringkasan */}
            <div className="row g-3 mb-4">
                <StatCard
                    label="Jumlah Barang"
                    value={formatAngka(ringkasan.total_barang)}
                    note={`${ringkasan.total_kategori} kategori`}
                />
                <StatCard
                    label="Total Stok"
                    value={formatAngka(ringkasan.total_stok)}
                    note="unit di gudang"
                    color="info"
                />
                <StatCard
                    label="Nilai Persediaan"
                    value={formatRupiah(ringkasan.nilai_stok)}
                    note="harga × stok"
                    color="success"
                />
                <StatCard
                    label="Stok Menipis"
                    value={formatAngka(ringkasan.jumlah_stok_menipis)}
                    note={`stok ≤ ${ringkasan.batas_stok_menipis}`}
                    color={ringkasan.jumlah_stok_menipis > 0 ? 'danger' : 'secondary'}
                />
            </div>

            <div className="row g-4 mb-4">

                {/* Grafik transaksi 7 hari */}
                <div className="col-lg-8">
                    <div className="card shadow-sm h-100">
                        <div className="card-header bg-white">
                            <h5 className="mb-0">Barang Masuk & Keluar 7 Hari Terakhir</h5>
                        </div>
                        <div className="card-body">
                            <GrafikTransaksi data={data.transaksi_7_hari} />
                        </div>
                    </div>
                </div>

                {/* Barang per kategori */}
                <div className="col-lg-4">
                    <div className="card shadow-sm h-100">
                        <div className="card-header bg-white">
                            <h5 className="mb-0">Barang per Kategori</h5>
                        </div>
                        <div className="card-body">
                            {data.barang_per_kategori.length === 0 && (
                                <p className="text-muted mb-0">Belum ada kategori</p>
                            )}
                            {data.barang_per_kategori.map((k) => (
                                <div key={k.nama} className="mb-3">
                                    <div className="d-flex justify-content-between small">
                                        <span>{k.nama}</span>
                                        <span className="text-muted">{k.jumlah} barang</span>
                                    </div>
                                    <div className="progress" style={{ height: '8px' }}>
                                        <div
                                            className="progress-bar"
                                            style={{ width: `${(k.jumlah / maksKategori) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className="row g-4">

                {/* Stok menipis */}
                <div className="col-lg-5">
                    <div className="card shadow-sm h-100">
                        <div className="card-header bg-white d-flex justify-content-between align-items-center">
                            <h5 className="mb-0">Stok Menipis</h5>
                            <Link to="/transaksi" className="btn btn-sm btn-outline-primary">
                                Catat barang masuk
                            </Link>
                        </div>
                        <div className="card-body p-0">
                            <table className="table mb-0">
                                <tbody>
                                    {data.stok_menipis.length === 0 ? (
                                        <tr>
                                            <td className="text-center text-muted py-4">
                                                Semua stok aman
                                            </td>
                                        </tr>
                                    ) : data.stok_menipis.map((b) => (
                                        <tr key={b.id}>
                                            <td>
                                                <small className="text-muted">{b.kode}</small>{' '}
                                                {b.nama}
                                            </td>
                                            <td className="text-end">
                                                <span className={`badge ${b.stok === 0 ? 'bg-danger' : 'bg-warning text-dark'}`}>
                                                    {b.stok === 0 ? 'Habis' : `Sisa ${b.stok}`}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Transaksi terbaru */}
                <div className="col-lg-7">
                    <div className="card shadow-sm h-100">
                        <div className="card-header bg-white d-flex justify-content-between align-items-center">
                            <h5 className="mb-0">Transaksi Terbaru</h5>
                            <Link to="/transaksi" className="btn btn-sm btn-outline-primary">
                                Lihat semua
                            </Link>
                        </div>
                        <div className="card-body p-0">
                            <table className="table mb-0">
                                <tbody>
                                    {data.transaksi_terbaru.length === 0 ? (
                                        <tr>
                                            <td className="text-center text-muted py-4">
                                                Belum ada transaksi
                                            </td>
                                        </tr>
                                    ) : data.transaksi_terbaru.map((t) => (
                                        <tr key={t.id}>
                                            <td className="text-nowrap small text-muted">
                                                {formatTanggal(t.tanggal)}
                                            </td>
                                            <td>{t.barang?.nama}</td>
                                            <td className="text-end text-nowrap">
                                                <span className={t.jenis === 'masuk' ? 'text-success' : 'text-danger'}>
                                                    {t.jenis === 'masuk' ? '+' : '-'}{formatAngka(t.jumlah)}
                                                </span>
                                            </td>
                                            <td className="small text-muted">{t.user?.name}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
