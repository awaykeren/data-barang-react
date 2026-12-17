import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Barang from './Barang';

function Dashboard() {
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
                <div className="container">
                    <span className="navbar-brand">
                        Aplikasi Data Barang
                    </span>
                    <div className="d-flex align-items-center gap-3">
                        <span className="text-white">
                            {user?.name}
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
            <Barang />
        </>
    );
}

export default Dashboard;