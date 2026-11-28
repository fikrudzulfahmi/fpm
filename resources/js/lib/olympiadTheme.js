/**
 * Tema visual portal olimpiade.
 *
 * Sejak portal CBT disatukan dengan design system situs FPM, semua mapel
 * memakai satu aksen yang sama: hijau tua, emas, krem, putih. Tidak ada lagi
 * gradien biru/ungu/merah per mata pelajaran — mapel dibedakan lewat nama dan
 * inisial, bukan warna.
 *
 * Bentuk objek tetap dipertahankan (gradient/soft/border/text/chip/button/ring/
 * dot) karena dipakai juga oleh halaman admin & sekolah. Nilainya sekarang
 * seragam.
 */
const FPM_THEME = {
    key: 'fpm',
    emoji: '🏅',
    gradient: 'from-[#05231e] via-[#064b3d] to-[#05231e]',
    soft: 'bg-[#f8f6ec]',
    border: 'border-[#e2c33f]',
    text: 'text-[#064b3d]',
    chip: 'bg-[#fdf6d3] text-[#3f3410]',
    button: 'bg-[#064b3d] hover:bg-[#0a5b4a]',
    ring: 'ring-[#e2c33f]/40',
    dot: 'bg-[#064b3d]',
};

/** Inisial 2 huruf untuk badge mapel (emoji tidak selalu tersedia di semua perangkat). */
export function subjectInitials(name = '') {
    return String(name)
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0])
        .join('')
        .toUpperCase();
}

/**
 * Dulu warna ditentukan dari kata kunci nama mapel. Sekarang semua mapel
 * memakai tema FPM yang sama agar portal konsisten; argumen tetap diterima
 * supaya semua pemanggil lama tidak perlu diubah.
 */
export function subjectTheme(_name = '') {
    return FPM_THEME;
}

export const STATE_LABEL = {
    buka: 'Dibuka',
    belum: 'Belum dibuka',
    tutup: 'Ditutup',
    nonaktif: 'Nonaktif',
};

export const STATE_STYLE = {
    buka: 'bg-[#dceae4] text-[#0a5b4a]',
    belum: 'bg-[#fdf6d3] text-[#5c4a0d]',
    tutup: 'bg-[#f1eee1] text-[#5c6e67]',
    nonaktif: 'bg-[#f1eee1] text-[#8f2f2f]',
};

export function formatDateTimeId(value) {
    if (!value) {
        return '-';
    }

    return new Date(value).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}
