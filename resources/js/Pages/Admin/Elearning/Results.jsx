import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '../../../Layouts/AppLayout';

function fmt(value) {
    if (!value) {
        return '-';
    }

    return new Date(value).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export default function AdminElearningResults({ subjects = [], attempts = [], filter = {} }) {
    const changeSubject = (value) => {
        router.get('/admin/elearning/hasil', value ? { subject_id: value } : {}, { preserveState: true, preserveScroll: true });
    };

    const total = attempts.length;
    const selesai = attempts.filter((row) => row.status !== 'in_progress').length;
    const lulus = attempts.filter((row) => row.passed).length;

    return (
        <AppLayout title="Rekap Hasil Elearning">
            <Head title="Rekap Hasil Elearning" />

            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <Link href="/admin/elearning" className="text-sm font-medium text-slate-500 hover:text-slate-800">
                        ← Elearning Olimpiade
                    </Link>
                    <h1 className="mt-1 text-xl font-bold text-slate-900">Rekap Hasil Ujian</h1>
                    <p className="text-sm text-slate-500">Menampilkan maksimal 500 percobaan terbaru.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <select
                        value={filter.subject_id ?? ''}
                        onChange={(e) => changeSubject(e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                        <option value="">Semua mapel</option>
                        {subjects.map((subject) => (
                            <option key={subject.id} value={subject.id}>
                                {subject.name}
                            </option>
                        ))}
                    </select>
                    <a
                        href={`/admin/elearning/hasil/unduh${filter.subject_id ? `?subject_id=${filter.subject_id}` : ''}`}
                        className="rounded-lg bg-[#0f3d33] px-4 py-2 text-sm font-semibold text-white hover:bg-[#14532d]"
                    >
                        Unduh CSV
                    </a>
                </div>
            </div>

            <div className="mb-4 grid grid-cols-3 gap-3">
                {[
                    ['Percobaan', total],
                    ['Selesai', selesai],
                    ['Lulus ambang', lulus],
                ].map(([label, value]) => (
                    <div key={label} className="rounded-2xl bg-white px-4 py-3 shadow-sm ring-1 ring-slate-200">
                        <p className="text-[10px] uppercase tracking-wide text-slate-400">{label}</p>
                        <p className="text-xl font-bold text-slate-900">{value}</p>
                    </div>
                ))}
            </div>

            <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                        <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                            <tr>
                                <th className="px-4 py-2.5">Mapel</th>
                                <th className="px-4 py-2.5">Peserta</th>
                                <th className="px-4 py-2.5">Sekolah</th>
                                <th className="px-4 py-2.5">Status</th>
                                <th className="px-4 py-2.5">Benar</th>
                                <th className="px-4 py-2.5">Nilai</th>
                                <th className="px-4 py-2.5">Selesai</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {attempts.map((row) => (
                                <tr key={row.id} className="hover:bg-slate-50/70">
                                    <td className="px-4 py-2.5 font-medium text-slate-800">{row.subject}</td>
                                    <td className="px-4 py-2.5 text-slate-700">
                                        {row.participant}
                                        {row.is_guest && (
                                            <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-500">
                                                tamu
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-2.5 text-slate-600">{row.school ?? '-'}</td>
                                    <td className="px-4 py-2.5 text-slate-600">{row.status}</td>
                                    <td className="px-4 py-2.5 text-slate-600">
                                        {row.correct_count}/{row.total_questions}
                                    </td>
                                    <td className="px-4 py-2.5">
                                        <span
                                            className={`font-bold ${
                                                row.passed ? 'text-emerald-700' : 'text-slate-700'
                                            }`}
                                        >
                                            {row.score}
                                        </span>
                                    </td>
                                    <td className="px-4 py-2.5 text-slate-500">{fmt(row.finished_at)}</td>
                                </tr>
                            ))}
                            {attempts.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="px-4 py-10 text-center text-sm text-slate-500">
                                        Belum ada percobaan ujian pada filter ini.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
