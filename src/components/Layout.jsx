import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// Menu di navbar. NavLink otomatis memberi class "active"
// pada menu halaman yang sedang dibuka.
const MENU = [
    { to: '/', label: 'Dashboard', end: true },
    { to: '/barang', label: 'Barang' },
    { to: '/kategori', label: 'Kategori' },
    { to: '/transaksi', label: 'Transaksi' }
];

// Kerangka halaman setelah login: navbar di atas, isi halaman di <Outlet />
function Layout() {

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        if (!window.confirm('Yakin ingin logout?')) {
            return;
        }
        try {
            await logout();
        } finally {
            navigate('/login', { replace: true });
        }
    };

    return (
        <>
            <nav className="navbar navbar-dark bg-primary">
                <div className="container flex-wrap gap-2">
                    <span className="navbar-brand">
                        Aplikasi Data Barang
                    </span>

                    <ul className="navbar-nav flex-row gap-3 me-auto">
                        {MENU.map((item) => (
                            <li className="nav-item" key={item.to}>
                                <NavLink
                                    to={item.to}
                                    end={item.end}
                                    className="nav-link"
                                >
                                    {item.label}
                                </NavLink>
                            </li>
                        ))}
                    </ul>

                    <div className="d-flex align-items-center gap-3">
                        <span className="text-white">
                            {user?.name}
                            <span className="badge bg-light text-primary ms-2 text-capitalize">
                                {user?.role}
                            </span>
                        </span>
                        <button
                            className="btn btn-light btn-sm"
                            onClick={handleLogout}
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </nav>

            <Outlet />
        </>
    );
}

export default Layout;
