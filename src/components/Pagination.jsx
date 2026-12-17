// Tombol halaman yang bisa dipakai di tabel mana pun.
// meta: { current_page, last_page, total, from, to } dari API
function Pagination({ meta, onPageChange }) {

    if (!meta || meta.total === 0) {
        return null;
    }

    const { current_page: page, last_page: lastPage } = meta;

    // Tampilkan paling banyak 5 nomor halaman di sekitar halaman aktif
    const start = Math.max(1, Math.min(page - 2, lastPage - 4));
    const end = Math.min(lastPage, start + 4);
    const pages = [];

    for (let i = start; i <= end; i++) {
        pages.push(i);
    }

    const goTo = (target) => {
        if (target >= 1 && target <= lastPage && target !== page) {
            onPageChange(target);
        }
    };

    return (
        <div className="d-flex flex-wrap justify-content-between
            align-items-center gap-2">
            <small className="text-muted">
                Menampilkan {meta.from}–{meta.to} dari {meta.total} data
            </small>

            <nav>
                <ul className="pagination pagination-sm mb-0">
                    <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                        <button
                            className="page-link"
                            onClick={() => goTo(page - 1)}
                        >
                            &laquo;
                        </button>
                    </li>

                    {pages.map((p) => (
                        <li
                            key={p}
                            className={`page-item ${p === page ? 'active' : ''}`}
                        >
                            <button
                                className="page-link"
                                onClick={() => goTo(p)}
                            >
                                {p}
                            </button>
                        </li>
                    ))}

                    <li className={`page-item ${page === lastPage ? 'disabled' : ''}`}>
                        <button
                            className="page-link"
                            onClick={() => goTo(page + 1)}
                        >
                            &raquo;
                        </button>
                    </li>
                </ul>
            </nav>
        </div>
    );
}

export default Pagination;
