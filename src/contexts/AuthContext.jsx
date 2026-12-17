import {
    createContext,
    useContext,
    useEffect,
    useState
} from 'react';

import {
    loginAPI,
    getUserAPI,
    logoutAPI
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Memeriksa login saat aplikasi dibuka
    useEffect(() => {

        const token = sessionStorage.getItem('access_token');

        if (!token) {
            setLoading(false);
            return;
        }

        getUserAPI()
            .then(response => {
                setUser(response.data.user);
            })
            .catch(() => {
                sessionStorage.removeItem('access_token');
                setUser(null);
            })
            .finally(() => {
                setLoading(false);
            });

    }, []);

    // Proses login
    const login = async (credentials) => {

        const response = await loginAPI(credentials);

        sessionStorage.setItem(
            'access_token',
            response.data.access_token
        );

        setUser(response.data.user);

        return response.data;
    };

    // Proses logout
    const logout = async () => {

        try {
            await logoutAPI();
        } finally {
            sessionStorage.removeItem('access_token');
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                logout,
                isAuthenticated: !!user
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
