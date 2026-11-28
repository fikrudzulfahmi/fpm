import { Link } from '@inertiajs/react';
import CbtLayout from '../../Layouts/CbtLayout';
import QuestionText from '../../Components/Cbt/QuestionText';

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

const FLAG = {
    benar: 'cbt-badge--ok',
    salah: 'cbt-badge--danger',
    kosong: 'cbt-badge--muted',
    terjawab: 'cbt-badge--muted',
};

export default function CbtResult({ attempt, review = [], reviewLocked = false }) {
    return (
        <CbtLayout title={`Hasil ${attempt.round ?? attempt.subject}`}>
            <section className="cbt-scorecard">
                <p className="cbt-eyebrow cbt-eyebrow--gold">
                    Hasil ujian · {attempt.subject}
                    {attempt.round ? ` · ${attempt.round}` : ''}
                </p>
                <h1>{attempt.participant}</h1>
                {attempt.school && <p className="cbt-scorecard__sub">{attempt.school}</p>}

                <div className="cbt-metrics">
                    <div className="cbt-metric">
                        <p className="cbt-metric__label">Nilai</p>
                        <p className="cbt-metric__value">{attempt.score}</p>
                    </div>
                    <div className="cbt-metric">
                        <p className="cbt-metric__label">Benar</p>
                        <p className="cbt-metric__value">
                            {attempt.correct_count}
                            <small>/{attempt.total_questions}</small>
                        </p>
                    </div>
                    <div className="cbt-metric">
                        <p className="cbt-metric__label">Peringkat</p>
                        <p className="cbt-metric__value">{attempt.rank ?? '—'}</p>
                    </div>
                </div>

                <p className="cbt-scorecard__foot">
                    Mulai {fmt(attempt.started_at)} · Selesai {fmt(attempt.finished_at)}
                </p>
                {!attempt.results_published && (
                    <p className="cbt-scorecard__flag">Peringkat resmi menunggu pengumuman panitia</p>
                )}
            </section>

            <div className="cbt-btnrow cbt-section">
                <Link
                    href={attempt.is_guest ? '/olimpiade/coba' : '/olimpiade/ruang'}
                    className="cbt-btn cbt-btn--outline cbt-btn--sm"
                >
                    ← {attempt.is_guest ? 'Uji coba lagi' : 'Ruang peserta'}
                </Link>
            </div>

            {review.length > 0 && (
                <section className="cbt-section">
                    <div className="cbt-section__head">
                        <h2>Pembahasan jawaban</h2>
                        <span className="cbt-small cbt-muted">{review.length} soal</span>
                    </div>
                    {reviewLocked && (
                        <p className="cbt-notice cbt-notice--inline">
                            Kunci dan pembahasan dibuka setelah babak ini ditutup panitia. Untuk sekarang
                            hanya jawaban yang Anda pilih yang ditampilkan.
                        </p>
                    )}
                    <div className="cbt-panel">
                        <ul>
                            {review.map((item) => {
                                const flag = reviewLocked
                                    ? item.chosen
                                        ? 'terjawab'
                                        : 'kosong'
                                    : item.is_correct
                                      ? 'benar'
                                      : item.chosen
                                        ? 'salah'
                                        : 'kosong';

                                return (
                                    <li key={item.no} className="cbt-reviewitem">
                                        <div className="cbt-reviewitem__head">
                                            <div className="cbt-reviewitem__q">
                                                <span className="cbt-tnum cbt-muted">{item.no}.</span>
                                                <QuestionText text={item.text} className="cbt-reviewitem__text" />
                                            </div>
                                            <span className={`cbt-badge ${FLAG[flag] ?? 'cbt-badge--muted'}`}>
                                                {reviewLocked
                                                    ? item.chosen
                                                        ? 'Terjawab'
                                                        : 'Kosong'
                                                    : item.is_correct
                                                      ? 'Benar'
                                                      : item.chosen
                                                        ? 'Salah'
                                                        : 'Kosong'}
                                            </span>
                                        </div>
                                        {item.image && (
                                            <figure className="ex-figure">
                                                <img src={item.image} alt="Ilustrasi soal" loading="lazy" />
                                            </figure>
                                        )}
                                        <div className="cbt-reviewitem__opts">
                                            {Object.entries(item.options).map(([key, text]) => {
                                                const isKey = !reviewLocked && key === item.correct;
                                                const isChosen = key === item.chosen;

                                                return (
                                                    <p
                                                        key={key}
                                                        className={`cbt-optrow${
                                                            isKey
                                                                ? ' cbt-optrow--key'
                                                                : isChosen
                                                                  ? ' cbt-optrow--chosen'
                                                                  : ''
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
                                );
                            })}
                        </ul>
                    </div>
                </section>
            )}
        </CbtLayout>
    );
}
