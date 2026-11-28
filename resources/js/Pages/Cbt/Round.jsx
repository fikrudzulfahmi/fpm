import { Link, useForm } from '@inertiajs/react';
import CbtLayout from '../../Layouts/CbtLayout';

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
    const { post, processing } = useForm({});

    const start = () => {
        post(`/olimpiade/babak/${round.id}/mulai`);
    };

    const hasQuestions = round.question_count > 0;
    const ready = state === 'siap' && hasQuestions;

    return (
        <CbtLayout title={round.name}>
            <article className="cbt-roundcard">
                <div className="cbt-roundhead">
                    <p className="cbt-eyebrow cbt-eyebrow--gold">{subject.name}</p>
                    <h1>{round.name}</h1>
                    {subject.description && <p>{subject.description}</p>}
                </div>

                <div className="cbt-roundbody">
                    <dl className="cbt-facts">
                        {[
                            [
                                'Jumlah soal',
                                round.question_count > 0
                                    ? `${Math.min(round.questions_to_serve, round.question_count)} soal`
                                    : 'Belum tersedia',
                            ],
                            ['Waktu', `${round.duration_minutes} menit`],
                            ['Lolos babak', round.qualifiers_limit ? `${round.qualifiers_limit} peserta` : '—'],
                            ['Pengumuman', round.results_published_at ? fmt(round.results_published_at) : 'Menyusul'],
                        ].map(([label, value]) => (
                            <div key={label} className="cbt-fact">
                                <dt>{label}</dt>
                                <dd>{value}</dd>
                            </div>
                        ))}
                    </dl>

                    {state === 'siap' && !hasQuestions ? (
                        <p className="cbt-notice cbt-section cbt-notice--inline">
                            Soal babak ini belum diunggah panitia. Coba lagi nanti atau hubungi panitia.
                        </p>
                    ) : ready ? (
                        <button
                            type="button"
                            onClick={start}
                            disabled={processing}
                            className="cbt-btn cbt-btn--block cbt-section"
                        >
                            {processing ? 'Menyiapkan soal…' : 'Mulai kerjakan sekarang'}
                        </button>
                    ) : (
                        <p className="cbt-notice cbt-section cbt-notice--inline">
                            {BLOCKED_COPY[state] ?? 'Babak ini belum bisa dikerjakan.'}
                        </p>
                    )}

                    <ul className="cbt-rules">
                        <li>Waktu mulai berjalan begitu tombol mulai ditekan dan tidak bisa dijeda.</li>
                        <li>Jawaban tersimpan otomatis setiap kali Anda memilih opsi.</li>
                        <li>Ujian terkumpul sendiri saat waktu habis.</li>
                        <li>Satu akun hanya untuk satu peserta. Jangan membuka ujian di dua perangkat.</li>
                    </ul>

                    <p className="cbt-window">
                        {round.opens_at ? `Dibuka ${fmt(round.opens_at)}` : 'Jadwal buka menyusul'}
                        {round.closes_at ? ` · ditutup ${fmt(round.closes_at)}` : ''}
                    </p>

                    <Link href="/olimpiade/ruang" className="cbt-linkback">
                        ← Kembali ke ruang peserta
                    </Link>
                </div>
            </article>
        </CbtLayout>
    );
}
