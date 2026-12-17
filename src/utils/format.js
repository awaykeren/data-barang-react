// Format angka menjadi Rupiah, contoh: Rp 125.000
export function formatRupiah(angka) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0
    }).format(Number(angka));
}

// Format angka biasa dengan pemisah ribuan, contoh: 1.250
export function formatAngka(angka) {
    return new Intl.NumberFormat('id-ID').format(Number(angka));
}

// Tanggal "2026-12-17" -> "17 Des 2026"
export function formatTanggal(tanggal) {
    return new Date(`${tanggal}T00:00:00`).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
}

// Tanggal hari ini (zona waktu lokal) dalam format YYYY-MM-DD
export function hariIni() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
