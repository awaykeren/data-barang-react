// Mengambil pesan error yang paling jelas dari respons API
export function getErrorMessage(err, fallback = 'Terjadi kesalahan') {

    if (!err.response) {
        return 'Tidak bisa terhubung ke server API.';
    }

    return err.response.data?.message || fallback;
}
