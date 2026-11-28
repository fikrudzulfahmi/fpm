import { Link } from '@inertiajs/react';
import CbtLayout from '../../Layouts/CbtLayout';
import { subjectTheme } from '../../lib/olympiadTheme';

const STATE_COPY = {
    siap: { label: 'Siap dikerjakan', className: 'bg-emerald-100 text-emerald-800' },
    berjalan: { label: 'Sedang dikerjakan', className: 'bg-amber-100 text-amber-900' },
    selesai: { label: 'Sudah selesai', className: 'bg-slate-200 text-slate-700' },
    menunggu: { label: 'Menunggu hasil babak sebelumnya', className: 'bg-sky-100 text-sky-800' },
    'tidak-lolos': { label: 'Tidak lolos ke babak ini', className: 'bg-rose-100 text-rose-800' },
    belum: { label: 'Belum dibuka', className: 'bg-amber-100 text-amber-900' },
    tutup: { label: 'Sudah ditutup', className: 'bg-slate-200 text-slate-700' },
    nonaktif: { label: 'Nonaktif', className: 'bg-rose-100 text-rose-800' },
};

function fmt(value, withTime = true) {
    if (!value) {
        return null;
    }

    return new Date(value).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
    });
}

export default function CbtDashboard({ participant, subjects = [] }) {
    return (
        <CbtLayout title="Ruang Peserta">
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">Peserta</p>
                <h1 className="mt-1 text-xl font-bold text-slate-900">{participant?.name}</h1>
                <p className="text-sm text-slate-600">
                    {[participant?.school, participant?.competition].filter(Boolean).join(' · ')}
                </p>
                {participant?.nisn && <p className="mt-1 text-xs text-slate-500">NISN {participant.nisn}</p>}
            </div>

            {subjects.length === 0 ? (
                <p className="mt-4 rounded-2xl bg-white px-4 py-6 text-sm text-slate-500 shadow-sm ring-1 ring-slate-200">
                    Belum ada mapel ujian yang dibuka panitia.
                </p>
            ) : (
                <div className="mt-4 space-y-4">
                    {subjects.map((subject) => {
                        const theme = subjectTheme(subject.name);

                        return (
                            <section key={subject.id} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
                                <div className={`bg-gradient-to-r ${theme.gradient} px-5 py-4 text-white`}>
                                    <p className="text-sm font-bold">{subject.name}</p>
                                    {subject.description && (
                                        <p className="mt-0.5 text-[11px] leading-relaxed text-white/75">{subject.description}</p>
                                    )}
                                </div>

                                <ul className="divide-y divide-slate-100">
                                    {subject.rounds.map((round) => {
                                        const emptyBank = round.state === 'siap' && round.question_count === 0;
                                        const state = emptyBank
                                            ? { label: 'Soal menyusul', className: 'bg-amber-100 text-amber-800' }
                                            : STATE_COPY[round.state] ?? { label: round.state, className: 'bg-slate-200 text-slate-700' };
                                        const attempt = round.attempt;

                                        return (
                                            <li key={round.id} className="px-5 py-4">
                                                <div className="flex flex-wrap items-start justify-between gap-3">
                                                    <div>
                                                        <p className="text-sm font-semibold text-slate-900">
                                                            {round.sort_order}. {round.name}
                                                        </p>
                                                        <p className="mt-0.5 text-[11px] text-slate-500">
                                                            {round.questions_to_serve} soal · {round.duration_minutes} menit
                                                            {round.qualifiers_limit ? ` · ${round.qualifiers_limit} peserta lolos` : ''}
                                                        </p>
                                                        <p className="mt-0.5 text-[11px] text-slate-400">
                                                            {round.opens_at ? `Buka ${fmt(round.opens_at)}` : 'Jadwal menyusul'}
                                                            {round.closes_at ? ` · tutup ${fmt(round.closes_at)}` : ''}
                                                        </p>
                                                    </div>
                                                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${state.className}`}>
                                                        {state.label}
                                                    </span>
                                                </div>

                                                {attempt && round.state === 'selesai' && (
                                                    <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                                                        Nilai {attempt.score} · benar {attempt.correct_count}/{attempt.total_questions}
                                                        {round.results_published_at ? '' : ' · menunggu pengumuman panitia'}
                                                    </p>
                                                )}

                                                <div className="mt-3 flex flex-wrap gap-2">
                                                    {round.state === 'siap' && !emptyBank && (
                                                        <Link
                                                            href={`/olimpiade/babak/${round.id}`}
                                                            className={`rounded-lg ${theme.button} px-4 py-2 text-xs font-bold text-white`}
                                                        >
                                                            Buka babak
                                                        </Link>
                                                    )}

                                                    {round.state === 'berjalan' && attempt && (
                                                        <Link
                                                            href={`/olimpiade/ujian/${attempt.token}`}
                                                            className="rounded-lg bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700"
                                                        >
                                                            Lanjutkan ujian
                                                        </Link>
                                                    )}

                                                    {round.state === 'selesai' && attempt && (
                                                        <Link
                                                            href={`/olimpiade/hasil/${attempt.token}`}
                                                            className="rounded-lg bg-white px-4 py-2 text-xs font-bold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
                                                        >
                                                            Lihat hasil
                                                        </Link>
                                                    )}
                                                </div>
                                            </li>
                                        );
                                    })}

                                    {subject.rounds.length === 0 && (
                                        <li className="px-5 py-4 text-xs text-slate-500">Babak belum disiapkan panitia.</li>
                                    )}
                                </ul>
                            </section>
                        );
                    })}
                </div>
            )}
        </CbtLayout>
    );
}
