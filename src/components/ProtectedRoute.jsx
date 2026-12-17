
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function ProtectedRoute() {

    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return (
            <div className="text-center mt-5">
                Memeriksa autentikasi...
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;
