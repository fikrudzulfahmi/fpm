import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '../../../Layouts/AppLayout';
import AdminStatCard from '../../../Components/AdminStatCard';

function fmt(value) {
    if (!value) {
        return '-';
    }

    return new Date(value).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

/** Nada badge status percobaan — hanya status yang bermakna, bukan warna per mapel. */
const STATUS_BADGE = {
    submitted: 'badge--approved',
    finished: 'badge--approved',
    in_progress: 'badge--pending',
    expired: 'badge--rejected',
};

export default function AdminElearningResults({ subjects = [], attempts = [], filter = {} }) {
    const changeSubject = (value) => {
        router.get('/admin/elearning/hasil', value ? { subject_id: value } : {}, { preserveState: true, preserveScroll: true });
    };

    const total = attempts.length;
    const selesai = attempts.filter((row) => row.status !== 'in_progress').length;
    const lulus = attempts.filter((row) => row.passed).length;

    return (
        <AppLayout title="Rekap Hasil CBT">
            <Head title="Rekap Hasil CBT" />

            <div className="page-head-row">
                <div>
                    <Link href="/admin/elearning" className="text-sm font-medium text-slate-500 hover:text-slate-800">
                        ← CBT Olimpiade
                    </Link>
                    <h1 className="page-title mt-1">Rekap Hasil Ujian</h1>
                    <p className="page-sub">Menampilkan maksimal 500 percobaan terbaru.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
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
                        className="btn btn--dark btn--sm"
                    >
                        Unduh CSV
                    </a>
                    <a
                        href={`/admin/elearning/hasil/cetak${filter.subject_id ? `?subject_id=${filter.subject_id}&auto=1` : '?auto=1'}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn--ghost btn--sm"
                    >
                        Cetak nilai akhir
                    </a>
                </div>
            </div>

            <div className="mb-4 grid gap-3 sm:grid-cols-3">
                <AdminStatCard label="Percobaan" value={total} hint="Seluruh status" icon="list" />
                <AdminStatCard label="Selesai" value={selesai} hint="Sudah mengumpulkan" icon="check" />
                <AdminStatCard label="Lulus ambang" value={lulus} hint="Nilai di atas ambang" icon="trophy" />
            </div>

            <section className="panel panel--flush">
                <div className="panel__head">
                    <div>
                        <h2 className="panel__title">Percobaan ujian</h2>
                        <p className="page-sub">Diurutkan dari percobaan terbaru.</p>
                    </div>
                    <span className="admin-chip">{total} baris</span>
                </div>

                <div className="overflow-x-auto">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th scope="col">Mapel</th>
                                <th scope="col">Peserta</th>
                                <th scope="col">Sekolah</th>
                                <th scope="col">Status</th>
                                <th scope="col">Benar</th>
                                <th scope="col">Nilai</th>
                                <th scope="col">Selesai</th>
                            </tr>
                        </thead>
                        <tbody>
                            {attempts.map((row) => (
                                <tr key={row.id}>
                                    <td className="font-semibold">{row.subject}</td>
                                    <td>
                                        {row.participant}
                                        {row.is_guest && (
                                            <span className="badge badge--status badge--neutral ml-2">tamu</span>
                                        )}
                                    </td>
                                    <td>{row.school ?? '-'}</td>
                                    <td>
                                        <span className={`badge badge--status ${STATUS_BADGE[row.status] ?? 'badge--neutral'}`}>
                                            {row.status}
                                        </span>
                                    </td>
                                    <td>
                                        {row.correct_count}/{row.total_questions}
                                    </td>
                                    <td>
                                        <span className={`font-bold ${row.passed ? 'text-[#064b3d]' : 'text-slate-700'}`}>
                                            {row.score}
                                        </span>
                                    </td>
                                    <td>{fmt(row.finished_at)}</td>
                                </tr>
                            ))}
                            {attempts.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="text-center text-sm text-slate-500">
                                        Belum ada percobaan ujian pada filter ini.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </AppLayout>
    );
}
