import { Head, Link, useForm } from '@inertiajs/react';
import CbtLayout from '../../Layouts/CbtLayout';
import { subjectTheme } from '../../lib/olympiadTheme';

function fmt(value) {
    if (!value) {
        return null;
    }

    return new Date(value).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

const BLOCKED_COPY = {
    belum: 'Babak ini belum dibuka panitia.',
    tutup: 'Waktu pengerjaan babak ini sudah ditutup.',
    nonaktif: 'Babak ini sedang tidak aktif.',
    menunggu: 'Hasil babak sebelumnya belum diumumkan panitia.',
    'tidak-lolos': 'Anda belum masuk daftar peserta yang lolos ke babak ini.',
};

export default function CbtRound({ subject, round, state }) {
    const theme = subjectTheme(subject.name);
    const { post, processing } = useForm({});

    const start = () => {
        post(`/olimpiade/babak/${round.id}/mulai`);
    };

    const hasQuestions = round.question_count > 0;
    const ready = state === 'siap' && hasQuestions;

    return (
        <CbtLayout title={round.name}>
            <div className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
                <div className={`bg-gradient-to-r ${theme.gradient} px-6 py-5 text-white`}>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">{subject.name}</p>
                    <h1 className="mt-1 text-xl font-bold">{round.name}</h1>
                    {subject.description && <p className="mt-1 text-xs text-white/75">{subject.description}</p>}
                </div>

                <div className="px-6 py-5">
                    <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                        {[
                            ['Jumlah soal', `${Math.min(round.questions_to_serve, round.question_count)} soal`],
                            ['Waktu', `${round.duration_minutes} menit`],
                            ['Lolos babak', round.qualifiers_limit ? `${round.qualifiers_limit} peserta` : '—'],
                            ['Pengumuman', round.results_published_at ? fmt(round.results_published_at) : 'Menyusul'],
                        ].map(([label, value]) => (
                            <div key={label} className="rounded-xl bg-slate-50 px-3 py-2.5 ring-1 ring-slate-200">
                                <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{label}</dt>
                                <dd className="mt-0.5 text-sm font-bold text-slate-800">{value}</dd>
                            </div>
                        ))}
                    </dl>

                    <ul className="mt-4 space-y-1.5 text-xs leading-relaxed text-slate-600">
                        <li>• Waktu mulai berjalan begitu tombol mulai ditekan dan tidak bisa dijeda.</li>
                        <li>• Jawaban tersimpan otomatis setiap kali Anda memilih opsi.</li>
                        <li>• Ujian terkumpul sendiri saat waktu habis.</li>
                        <li>• Satu akun hanya untuk satu peserta. Jangan membuka ujian di dua perangkat.</li>
                    </ul>

                    <div className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-slate-500 ring-1 ring-slate-200">
                        {round.opens_at ? `Dibuka ${fmt(round.opens_at)}` : 'Jadwal buka menyusul'}
                        {round.closes_at ? ` · ditutup ${fmt(round.closes_at)}` : ''}
                    </div>

                    {state === 'siap' && !hasQuestions ? (
                        <p className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900 ring-1 ring-amber-200">
                            Soal babak ini belum diunggah panitia. Coba lagi nanti atau hubungi panitia.
                        </p>
                    ) : ready ? (
                        <button
                            type="button"
                            onClick={start}
                            disabled={processing}
                            className="mt-5 w-full rounded-xl bg-emerald-900 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-950 disabled:opacity-60"
                        >
                            {processing ? 'Menyiapkan soal…' : 'Mulai kerjakan sekarang'}
                        </button>
                    ) : (
                        <p className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900 ring-1 ring-amber-200">
                            {BLOCKED_COPY[state] ?? 'Babak ini belum bisa dikerjakan.'}
                        </p>
                    )}

                    <Link href="/olimpiade/ruang" className="mt-3 block text-center text-xs font-semibold text-slate-500 hover:text-slate-700">
                        ← Kembali ke ruang peserta
                    </Link>
                </div>
            </div>
        </CbtLayout>
    );
}
