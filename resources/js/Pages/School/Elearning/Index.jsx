import { Head, Link } from '@inertiajs/react';
import AppLayout from '../../../Layouts/AppLayout';
import { formatDateTimeId, STATE_LABEL, STATE_STYLE, subjectInitials, subjectTheme } from '../../../lib/olympiadTheme';

export default function ElearningIndex({ subjects = [], guest_enabled = false }) {
    return (
        <AppLayout title="Elearning Olimpiade">
            <Head title="Elearning Olimpiade" />

            <div className="mb-6 overflow-hidden rounded-2xl bg-gradient-to-br from-[#0f3d33] via-[#14532d] to-[#052e23] px-6 py-6 text-white shadow-lg">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#e9d8a6]">
                    FPM XII 2027 · Elearning
                </p>
                <h1 className="mt-1 text-2xl font-bold" style={{ color: '#ffffff' }}>
                    Olimpiade Mata Pelajaran
                </h1>
                <p className="mt-2 max-w-2xl text-sm text-white/80">
                    Ujian dikerjakan daring. Aturan tiap mapel — jumlah soal, durasi, dan nilai lulus —
                    mengikuti regulasi edisi tahun ini.
                </p>
                {guest_enabled && (
                    <Link
                        href="/elearning/tamu"
                        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white/15 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/30 hover:bg-white/25"
                    >
                        Coba ujian sebagai tamu
                    </Link>
                )}
            </div>

            {subjects.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                    <p className="text-sm font-semibold text-slate-700">Belum ada mata pelajaran dibuka</p>
                    <p className="mt-1 text-sm text-slate-500">
                        Panitia belum menambahkan mapel olimpiade untuk edisi ini. Silakan cek kembali nanti.
                    </p>
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {subjects.map((subject) => {
                        const theme = subjectTheme(subject.name);
                        const usedUp = subject.attempts_used >= subject.max_attempts;

                        return (
                            <div
                                key={subject.id}
                                className={`flex min-w-0 flex-col overflow-hidden rounded-2xl border ${theme.border} bg-white shadow-sm`}
                            >
                                <div className={`bg-gradient-to-br ${theme.gradient} px-5 py-5 text-white`}>
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-sm font-bold ring-1 ring-white/25">
                                                {subjectInitials(subject.name)}
                                            </span>
                                            <h2 className="mt-2 text-lg font-bold leading-tight">{subject.name}</h2>
                                            {subject.competition && (
                                                <p className="mt-1 text-xs text-white/75">{subject.competition}</p>
                                            )}
                                        </div>
                                        <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${STATE_STYLE[subject.state] ?? STATE_STYLE.nonaktif}`}>
                                            {STATE_LABEL[subject.state] ?? subject.state}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex flex-1 flex-col gap-3 px-5 py-4">
                                    {subject.description && (
                                        <p className="line-clamp-2 text-sm text-slate-600">{subject.description}</p>
                                    )}

                                    <dl className="grid grid-cols-3 gap-2 text-center">
                                        <div className={`rounded-lg ${theme.soft} px-2 py-2`}>
                                            <dt className="text-[10px] uppercase tracking-wide text-slate-500">Soal</dt>
                                            <dd className={`text-sm font-bold ${theme.text}`}>{subject.questions_to_serve}</dd>
                                        </div>
                                        <div className={`rounded-lg ${theme.soft} px-2 py-2`}>
                                            <dt className="text-[10px] uppercase tracking-wide text-slate-500">Durasi</dt>
                                            <dd className={`text-sm font-bold ${theme.text}`}>{subject.duration_minutes} mnt</dd>
                                        </div>
                                        <div className={`rounded-lg ${theme.soft} px-2 py-2`}>
                                            <dt className="text-[10px] uppercase tracking-wide text-slate-500">Lulus</dt>
                                            <dd className={`text-sm font-bold ${theme.text}`}>{subject.passing_score}</dd>
                                        </div>
                                    </dl>

                                    <div className="text-xs text-slate-500">
                                        {subject.opens_at && <p>Mulai: {formatDateTimeId(subject.opens_at)}</p>}
                                        {subject.closes_at && <p>Selesai: {formatDateTimeId(subject.closes_at)}</p>}
                                        <p className="mt-1">
                                            Percobaan: {subject.attempts_used}/{subject.max_attempts}
                                            {subject.best_score !== null && subject.best_score !== undefined && ` · Nilai terbaik ${subject.best_score}`}
                                        </p>
                                    </div>

                                    <div className="mt-auto">
                                        {subject.state === 'buka' && !usedUp ? (
                                            <Link
                                                href={`/elearning/${subject.id}`}
                                                className={`block rounded-lg ${theme.button} px-4 py-2 text-center text-sm font-semibold text-white`}
                                            >
                                                Buka ujian
                                            </Link>
                                        ) : (
                                            <Link
                                                href={`/elearning/${subject.id}`}
                                                className="block rounded-lg bg-slate-100 px-4 py-2 text-center text-sm font-semibold text-slate-600 hover:bg-slate-200"
                                            >
                                                {usedUp ? 'Lihat hasil' : 'Lihat aturan'}
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </AppLayout>
    );
}
