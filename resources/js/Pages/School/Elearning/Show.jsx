import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '../../../Layouts/AppLayout';
import { formatDateTimeId, STATE_LABEL, STATE_STYLE, subjectInitials, subjectTheme } from '../../../lib/olympiadTheme';

export default function ElearningShow({ subject, participants = [], attempts = [] }) {
    const theme = subjectTheme(subject?.name);
    const form = useForm({ participant_id: '' });
    const usedUp = attempts.length >= subject.max_attempts;

    const submit = (e) => {
        e.preventDefault();
        form.post(`/elearning/${subject.id}/mulai`);
    };

    return (
        <AppLayout title="Ujian Olimpiade">
            <Head title={`${subject.name} — CBT Olimpiade`} />

            <div className="mb-5">
                <Link href="/elearning" className="text-sm font-medium text-slate-500 hover:text-slate-800">
                    ← Semua mata pelajaran
                </Link>
            </div>

            <div className={`mb-5 overflow-hidden rounded-2xl bg-gradient-to-br ${theme.gradient} px-6 py-6 text-white shadow-lg`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-sm font-bold ring-1 ring-white/25">
                            {subjectInitials(subject.name)}
                        </span>
                        <h1 className="mt-2 text-2xl font-bold" style={{ color: '#ffffff' }}>
                            {subject.name}
                        </h1>
                        {subject.competition && <p className="mt-1 text-sm text-white/75">Cabang: {subject.competition}</p>}
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATE_STYLE[subject.state] ?? STATE_STYLE.nonaktif}`}>
                        {STATE_LABEL[subject.state] ?? subject.state}
                    </span>
                </div>
                {subject.description && <p className="mt-3 max-w-2xl text-sm text-white/85">{subject.description}</p>}
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">Aturan ujian</h2>
                    <dl className="mt-3 space-y-2 text-sm">
                        {[
                            ['Jumlah soal', `${subject.questions_to_serve} soal`],
                            ['Durasi', `${subject.duration_minutes} menit`],
                            ['Nilai lulus', subject.passing_score],
                            ['Percobaan', `${attempts.length}/${subject.max_attempts}`],
                            ['Bank soal', `${subject.question_count} soal tersedia`],
                        ].map(([label, value]) => (
                            <div key={label} className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2 last:border-0 last:pb-0">
                                <dt className="text-slate-500">{label}</dt>
                                <dd className="font-semibold text-slate-800">{value}</dd>
                            </div>
                        ))}
                    </dl>
                    <div className="mt-3 space-y-1 text-xs text-slate-500">
                        {subject.opens_at && <p>Dibuka: {formatDateTimeId(subject.opens_at)}</p>}
                        {subject.closes_at && <p>Ditutup: {formatDateTimeId(subject.closes_at)}</p>}
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
                    <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">Mulai ujian</h2>

                    {subject.state !== 'buka' ? (
                        <p className={`mt-3 rounded-lg ${theme.soft} px-4 py-3 text-sm ${theme.text}`}>
                            Ujian belum dapat dikerjakan. Status saat ini: {STATE_LABEL[subject.state] ?? subject.state}.
                        </p>
                    ) : usedUp ? (
                        <p className="mt-3 rounded-lg bg-slate-100 px-4 py-3 text-sm text-slate-700">
                            Batas percobaan ujian mapel ini sudah tercapai ({subject.max_attempts} kali).
                        </p>
                    ) : participants.length === 0 ? (
                        <p className="mt-3 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
                            Belum ada peserta terverifikasi yang bisa diikutkan. Pastikan pendaftaran peserta sudah
                            disetujui panitia.
                        </p>
                    ) : (
                        <form onSubmit={submit} className="mt-3 space-y-3">
                            <label className="block text-sm">
                                <span className="font-medium text-slate-700">Pilih peserta</span>
                                <select
                                    value={form.data.participant_id}
                                    onChange={(e) => form.setData('participant_id', e.target.value)}
                                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    required
                                >
                                    <option value="">— Pilih peserta —</option>
                                    {participants.map((participant) => (
                                        <option key={participant.id} value={participant.id}>
                                            {participant.full_name}
                                            {participant.competition ? ` · ${participant.competition}` : ''}
                                            {participant.nisn ? ` · ${participant.nisn}` : ''}
                                        </option>
                                    ))}
                                </select>
                                {form.errors.participant_id && (
                                    <span className="mt-1 block text-xs text-rose-600">{form.errors.participant_id}</span>
                                )}
                            </label>

                            <p className="text-xs text-slate-500">
                                Waktu mulai berjalan begitu ujian dibuka. Jangan tutup halaman sebelum menekan
                                “Selesai” — jawaban tersimpan otomatis tiap kali dipilih.
                            </p>

                            <button
                                type="submit"
                                disabled={form.processing}
                                className={`w-full rounded-lg ${theme.button} px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60`}
                            >
                                {form.processing ? 'Menyiapkan soal…' : 'Mulai ujian sekarang'}
                            </button>
                        </form>
                    )}
                </div>
            </div>

            {attempts.length > 0 && (
                <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="border-b border-slate-100 px-5 py-3">
                        <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">Riwayat percobaan</h2>
                    </div>
                    <table className="min-w-full text-sm">
                        <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                            <tr>
                                <th className="px-5 py-2">Peserta</th>
                                <th className="px-5 py-2">Status</th>
                                <th className="px-5 py-2">Benar</th>
                                <th className="px-5 py-2">Nilai</th>
                                <th className="px-5 py-2">Mulai</th>
                                <th className="px-5 py-2" />
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {attempts.map((attempt) => (
                                <tr key={attempt.id}>
                                    <td className="px-5 py-2.5 font-medium text-slate-800">{attempt.participant ?? '-'}</td>
                                    <td className="px-5 py-2.5 text-slate-600">{attempt.status}</td>
                                    <td className="px-5 py-2.5 text-slate-600">
                                        {attempt.correct_count}/{attempt.total_questions}
                                    </td>
                                    <td className="px-5 py-2.5 font-semibold text-slate-800">{attempt.score}</td>
                                    <td className="px-5 py-2.5 text-slate-500">{formatDateTimeId(attempt.started_at)}</td>
                                    <td className="px-5 py-2.5 text-right">
                                        <Link href={`/elearning/hasil/${attempt.token ?? attempt.id}`} className="text-sm font-semibold text-emerald-700 hover:underline">
                                            Hasil
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </AppLayout>
    );
}
