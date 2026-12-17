
import Pagination from './Pagination';

// Judul kolom yang bisa diklik untuk mengurutkan
function SortHeader({ column, label, sort, onSort }) {
    const active = sort?.column === column;
    const arrow = active ? (sort.dir === 'asc' ? ' ▲' : ' ▼') : '';

    return (
        <th
            role="button"
            className="user-select-none text-nowrap"
            title="Klik untuk mengurutkan"
            onClick={() => onSort(column)}
        >
            {label}{arrow}
        </th>
    );
}

function BarangTable({
    data,
    loading,
    search,
    onSearch,
    kategori,
    kategoriFilter,
    onKategoriFilter,
    meta,
    onPageChange,
    sort,
    onSort,
    canEdit,
    onEdit,
    onDelete
}) {

    const formatRupiah = (harga) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0
        }).format(Number(harga));
    };

    return (
        <div className="card shadow-sm">
            <div className="card-header bg-white d-flex flex-wrap gap-2
                justify-content-between align-items-center">
                <h5 className="mb-0">Daftar Barang</h5>

                <div className="d-flex flex-wrap gap-2">
                    <select
                        className="form-select"
                        style={{ width: 'auto' }}
                        value={kategoriFilter}
                        onChange={(e) => onKategoriFilter(e.target.value)}
                    >
                        <option value="">Semua kategori</option>
                        {kategori.map((k) => (
                            <option key={k.id} value={k.id}>
                                {k.nama}
                            </option>
                        ))}
                    </select>

                    <input
                        type="search"
                        className="form-control"
                        style={{ maxWidth: '280px' }}
                        placeholder="Cari kode atau nama barang..."
                        value={search}
                        onChange={(e) => onSearch(e.target.value)}
                    />
                </div>
            </div>

            <div className="card-body">
                {loading ? (
                    <div className="text-center p-4">
                        <div className="spinner-border text-primary"></div>
                        <p className="mt-2">Memuat data...</p>
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="table table-bordered table-striped">
                            <thead className="table-primary">
                                <tr>
                                    <th>No</th>
                                    <th>Foto</th>
                                    <SortHeader sort={sort} onSort={onSort} column="kode" label="Kode" />
                                    <SortHeader sort={sort} onSort={onSort} column="nama" label="Nama Barang" />
                                    <th>Kategori</th>
                                    <SortHeader sort={sort} onSort={onSort} column="harga" label="Harga" />
                                    <SortHeader sort={sort} onSort={onSort} column="stok" label="Stok" />
                                    {canEdit && <th>Aksi</th>}
                                </tr>
                            </thead>

                            <tbody>
                                {data.length === 0 ? (
                                    <tr>
                                        <td colSpan={canEdit ? 8 : 7} className="text-center">
                                            {search || kategoriFilter
                                                ? 'Barang tidak ditemukan'
                                                : 'Belum ada data barang'}
                                        </td>
                                    </tr>
                                ) : (
                                    data.map((item, index) => (
                                        <tr key={item.id}>
                                            <td>{(meta?.from ?? 1) + index}</td>
                                            <td>
                                                {item.foto_url ? (
                                                    <img
                                                        src={item.foto_url}
                                                        alt={item.nama}
                                                        className="rounded"
                                                        style={{ width: '48px', height: '48px', objectFit: 'cover' }}
                                                    />
                                                ) : (
                                                    <span className="text-muted small">-</span>
                                                )}
                                            </td>
                                            <td>{item.kode}</td>
                                            <td>{item.nama}</td>
                                            <td>
                                                {item.kategori?.nama ?? (
                                                    <span className="text-muted">-</span>
                                                )}
                                            </td>
                                            <td>{formatRupiah(item.harga)}</td>
                                            <td>{item.stok}</td>
                                            {canEdit && (
                                                <td>
                                                    <button
                                                        className="btn btn-warning btn-sm me-2"
                                                        onClick={() => onEdit(item)}
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        className="btn btn-danger btn-sm"
                                                        onClick={() => onDelete(item)}
                                                    >
                                                        Hapus
                                                    </button>
                                                </td>
                                            )}
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                <Pagination
                    meta={meta}
                    onPageChange={onPageChange}
                />
            </div>
        </div>
    );
}

export default BarangTable;