import { Head, Link } from '@inertiajs/react';
import { subjectTheme } from '../../../lib/olympiadTheme';

function fmt(value) {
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

export default function ElearningResult({ attempt, review = [] }) {
    const theme = subjectTheme(attempt.subject);
    const passed = attempt.passed;

    return (
        <>
            <Head title={`Hasil ${attempt.subject}`} />

            <div className="min-h-screen bg-slate-100 px-4 py-6 sm:px-6">
                <div className="mx-auto max-w-3xl">
                    <div className={`overflow-hidden rounded-2xl bg-gradient-to-br ${theme.gradient} px-6 py-6 text-white shadow-lg`}>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/70">
                            Hasil ujian · {attempt.subject}
                        </p>
                        <h1 className="mt-1 text-2xl font-bold">{attempt.participant}</h1>
                        {attempt.school && <p className="text-sm text-white/75">{attempt.school}</p>}

                        <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                            <div className="rounded-xl bg-white/10 px-2 py-3 ring-1 ring-white/20">
                                <p className="text-[10px] uppercase tracking-wide text-white/70">Nilai</p>
                                <p className="text-2xl font-bold">{attempt.score}</p>
                            </div>
                            <div className="rounded-xl bg-white/10 px-2 py-3 ring-1 ring-white/20">
                                <p className="text-[10px] uppercase tracking-wide text-white/70">Benar</p>
                                <p className="text-2xl font-bold">
                                    {attempt.correct_count}/{attempt.total_questions}
                                </p>
                            </div>
                            <div className="rounded-xl bg-white/10 px-2 py-3 ring-1 ring-white/20">
                                <p className="text-[10px] uppercase tracking-wide text-white/70">Nilai lulus</p>
                                <p className="text-2xl font-bold">{attempt.passing_score}</p>
                            </div>
                        </div>

                        <p
                            className={`mt-4 inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                                passed ? 'bg-emerald-400 text-emerald-950' : 'bg-rose-500 text-white'
                            }`}
                        >
                            {passed ? 'LULUS ambang nilai' : 'Belum mencapai ambang nilai'}
                        </p>
                        <p className="mt-2 text-[11px] text-white/70">
                            Mulai {fmt(attempt.started_at)} · selesai {fmt(attempt.finished_at)} · status {attempt.status}
                        </p>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                        <Link href="/elearning" className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50">
                            ← Daftar mapel
                        </Link>
                    </div>

                    <div className="mt-4 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
                        <div className="border-b border-slate-100 px-5 py-3">
                            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">Pembahasan jawaban</h2>
                        </div>
                        <ul className="divide-y divide-slate-100">
                            {review.map((item) => (
                                <li key={item.no} className="px-5 py-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <p className="text-sm font-semibold text-slate-800">
                                            {item.no}. <span className="font-normal whitespace-pre-line">{item.text}</span>
                                        </p>
                                        <span
                                            className={`flex-none rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                                item.is_correct ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                                            }`}
                                        >
                                            {item.is_correct ? 'Benar' : item.chosen ? 'Salah' : 'Kosong'}
                                        </span>
                                    </div>
                                    <div className="mt-2 space-y-1 text-sm">
                                        {Object.entries(item.options).map(([key, text]) => {
                                            const isKey = key === item.correct;
                                            const isChosen = key === item.chosen;

                                            return (
                                                <p
                                                    key={key}
                                                    className={`rounded-md px-2 py-1 ${
                                                        isKey
                                                            ? 'bg-emerald-50 font-semibold text-emerald-800'
                                                            : isChosen
                                                              ? 'bg-rose-50 text-rose-800'
                                                              : 'text-slate-600'
                                                    }`}
                                                >
                                                    {key}. {text}
                                                    {isKey && ' ✓'}
                                                    {isChosen && !isKey && ' ← jawaban Anda'}
                                                </p>
                                            );
                                        })}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </>
    );
}
