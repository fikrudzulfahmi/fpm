/**
 * Tema visual per mata pelajaran olimpiade.
 *
 * Regulasi tiap edisi bisa mengganti nama mapel (IPA, MIPA, Matematika, Aswaja,
 * PAI, IPS, Bahasa, ...), jadi warna ditentukan dari kata kunci nama mapel.
 * Mapel baru yang tidak dikenali otomatis memakai tema utama FPM (hijau–emas).
 */
const THEMES = [
    {
        match: ['mipa', 'fisika', 'kimia', 'biologi'],
        key: 'mipa',
        emoji: '🔬',
        gradient: 'from-teal-700 via-emerald-700 to-teal-900',
        soft: 'bg-teal-50',
        border: 'border-teal-200',
        text: 'text-teal-800',
        chip: 'bg-teal-100 text-teal-800',
        button: 'bg-teal-700 hover:bg-teal-800',
        ring: 'ring-teal-500/30',
        dot: 'bg-teal-500',
    },
    {
        match: ['ipa', 'sains', 'science'],
        key: 'ipa',
        emoji: '🌱',
        gradient: 'from-emerald-700 via-green-700 to-emerald-900',
        soft: 'bg-emerald-50',
        border: 'border-emerald-200',
        text: 'text-emerald-800',
        chip: 'bg-emerald-100 text-emerald-800',
        button: 'bg-emerald-700 hover:bg-emerald-800',
        ring: 'ring-emerald-500/30',
        dot: 'bg-emerald-500',
    },
    {
        match: ['matematika', 'math', 'mtk'],
        key: 'matematika',
        emoji: '📐',
        gradient: 'from-indigo-700 via-blue-700 to-indigo-900',
        soft: 'bg-indigo-50',
        border: 'border-indigo-200',
        text: 'text-indigo-800',
        chip: 'bg-indigo-100 text-indigo-800',
        button: 'bg-indigo-700 hover:bg-indigo-800',
        ring: 'ring-indigo-500/30',
        dot: 'bg-indigo-500',
    },
    {
        match: ['aswaja', 'ahlussunnah', 'nu'],
        key: 'aswaja',
        emoji: '🕌',
        gradient: 'from-amber-700 via-yellow-700 to-amber-900',
        soft: 'bg-amber-50',
        border: 'border-amber-200',
        text: 'text-amber-900',
        chip: 'bg-amber-100 text-amber-900',
        button: 'bg-amber-700 hover:bg-amber-800',
        ring: 'ring-amber-500/30',
        dot: 'bg-amber-500',
    },
    {
        match: ['pai', 'agama', 'quran', "qur'an", 'tahfidz', 'fiqih'],
        key: 'pai',
        emoji: '📖',
        gradient: 'from-rose-700 via-pink-700 to-rose-900',
        soft: 'bg-rose-50',
        border: 'border-rose-200',
        text: 'text-rose-800',
        chip: 'bg-rose-100 text-rose-800',
        button: 'bg-rose-700 hover:bg-rose-800',
        ring: 'ring-rose-500/30',
        dot: 'bg-rose-500',
    },
    {
        match: ['ips', 'sejarah', 'geografi', 'ekonomi', 'sosial'],
        key: 'ips',
        emoji: '🌏',
        gradient: 'from-orange-700 via-amber-700 to-orange-900',
        soft: 'bg-orange-50',
        border: 'border-orange-200',
        text: 'text-orange-800',
        chip: 'bg-orange-100 text-orange-800',
        button: 'bg-orange-700 hover:bg-orange-800',
        ring: 'ring-orange-500/30',
        dot: 'bg-orange-500',
    },
    {
        match: ['bahasa', 'inggris', 'arab', 'indonesia', 'english'],
        key: 'bahasa',
        emoji: '🗣️',
        gradient: 'from-sky-700 via-cyan-700 to-sky-900',
        soft: 'bg-sky-50',
        border: 'border-sky-200',
        text: 'text-sky-800',
        chip: 'bg-sky-100 text-sky-800',
        button: 'bg-sky-700 hover:bg-sky-800',
        ring: 'ring-sky-500/30',
        dot: 'bg-sky-500',
    },
    {
        match: ['tik', 'informatika', 'komputer', 'coding'],
        key: 'tik',
        emoji: '💻',
        gradient: 'from-slate-700 via-slate-800 to-slate-900',
        soft: 'bg-slate-50',
        border: 'border-slate-200',
        text: 'text-slate-800',
        chip: 'bg-slate-200 text-slate-800',
        button: 'bg-slate-800 hover:bg-slate-900',
        ring: 'ring-slate-500/30',
        dot: 'bg-slate-500',
    },
];

const FALLBACK = {
    key: 'fpm',
    emoji: '🏅',
    gradient: 'from-[#0f3d33] via-[#14532d] to-[#052e23]',
    soft: 'bg-[#f6f1e4]',
    border: 'border-[#d9c9a3]',
    text: 'text-[#0f3d33]',
    chip: 'bg-[#efe3c4] text-[#0f3d33]',
    button: 'bg-[#0f3d33] hover:bg-[#14532d]',
    ring: 'ring-[#c9a227]/40',
    dot: 'bg-[#c9a227]',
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

export function subjectTheme(name = '') {
    const haystack = String(name).toLowerCase();

    const found = THEMES.find((theme) => theme.match.some((keyword) => haystack.includes(keyword)));

    return found ?? FALLBACK;
}

export const STATE_LABEL = {
    buka: 'Dibuka',
    belum: 'Belum dibuka',
    tutup: 'Ditutup',
    nonaktif: 'Nonaktif',
};

export const STATE_STYLE = {
    buka: 'bg-emerald-100 text-emerald-800',
    belum: 'bg-amber-100 text-amber-800',
    tutup: 'bg-slate-200 text-slate-700',
    nonaktif: 'bg-rose-100 text-rose-800',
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
