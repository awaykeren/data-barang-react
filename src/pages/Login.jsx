import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function Login() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [form, setForm] = useState({
        email: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);

    // Pesan dari api.js kalau sesi habis dan token tidak bisa diperbarui
    const [error, setError] = useState(() => (
        sessionStorage.getItem('session_expired')
            ? 'Sesi Anda sudah berakhir, silakan login lagi.'
            : ''
    ));

    // Penanda cukup ditampilkan sekali
    useEffect(() => {
        sessionStorage.removeItem('session_expired');
    }, []);
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await login(form);
            navigate('/');

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Email atau password salah'
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container min-vh-100 d-flex
            justify-content-center align-items-center">
            <div className="card shadow p-4"
                style={{ width: '400px' }}>
                <h3 className="text-center mb-4">
                    Login Aplikasi
                </h3>
                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label className="form-label">
                            Email
                        </label>
                        <input
                            type="email"
                            name="email"
                            className="form-control"
                            value={form.email}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="mb-3">
                        <label className="form-label">
                            Password
                        </label>
                        <input
                            type="password"
                            name="password"
                            className="form-control"
                            value={form.password}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="btn btn-primary w-100"
                        disabled={loading}
                    >
                        {loading ? 'Memproses...' : 'Login'}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default Login;