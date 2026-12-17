import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from 'react-router-dom';

import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
    return (
        <AuthProvider>
            <ToastProvider>
            <BrowserRouter>
                <Routes>
                    <Route
                        path="/login"
                        element={<Login />}
                    />
                    <Route element={<ProtectedRoute />}>
                        <Route
                            path="/"
                            element={<Dashboard />}
                        />
                    </Route>
                    <Route
                        path="*"
                        element={<Navigate to="/" replace />}
                    />
                </Routes>
            </BrowserRouter>
            </ToastProvider>
        </AuthProvider>
    );
}

export default App;