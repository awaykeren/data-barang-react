
function BarangTable({ data, loading, onEdit, onDelete }) {

    const formatRupiah = (harga) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0
        }).format(Number(harga));
    };

    return (
        <div className="card shadow-sm">
            <div className="card-header bg-white">
                <h5 className="mb-0">Daftar Barang</h5>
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
                                    <th>Kode</th>
                                    <th>Nama Barang</th>
                                    <th>Harga</th>
                                    <th>Stok</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>

                            <tbody>
                                {data.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="text-center">
                                            Belum ada data barang
                                        </td>
                                    </tr>
                                ) : (
                                    data.map((item, index) => (
                                        <tr key={item.id}>
                                            <td>{index + 1}</td>
                                            <td>{item.kode}</td>
                                            <td>{item.nama}</td>
                                            <td>{formatRupiah(item.harga)}</td>
                                            <td>{item.stok}</td>
                                            <td>
                                                <button
                                                    className="btn btn-warning btn-sm me-2"
                                                    onClick={() => onEdit(item)}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    className="btn btn-danger btn-sm"
                                                    onClick={() => onDelete(item.id)}
                                                >
                                                    Hapus
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default BarangTable;