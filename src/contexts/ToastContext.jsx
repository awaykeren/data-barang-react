import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useState
} from 'react';

const ToastContext = createContext(null);

let nextId = 1;

// Menampilkan notifikasi kecil di pojok kanan atas.
// Pemakaian di komponen:
//   const toast = useToast();
//   toast.success('Data tersimpan');
//   toast.error('Gagal menyimpan');
export function ToastProvider({ children }) {

    const [toasts, setToasts] = useState([]);

    const remove = useCallback((id) => {
        setToasts((list) => list.filter((t) => t.id !== id));
    }, []);

    const show = useCallback((message, type) => {
        const id = nextId++;

        setToasts((list) => [...list, { id, message, type }]);

        // Hilang sendiri setelah 4 detik
        setTimeout(() => remove(id), 4000);
    }, [remove]);

    const toast = useMemo(() => ({
        success: (message) => show(message, 'success'),
        error: (message) => show(message, 'danger')
    }), [show]);

    return (
        <ToastContext.Provider value={toast}>
            {children}

            <div
                className="toast-container position-fixed top-0 end-0 p-3"
                style={{ zIndex: 1100 }}
            >
                {toasts.map((t) => (
                    <div
                        key={t.id}
                        className={`toast show align-items-center text-bg-${t.type} border-0`}
                        role="alert"
                    >
                        <div className="d-flex">
                            <div className="toast-body">
                                {t.message}
                            </div>
                            <button
                                type="button"
                                className="btn-close btn-close-white me-2 m-auto"
                                aria-label="Tutup"
                                onClick={() => remove(t.id)}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    return useContext(ToastContext);
}
