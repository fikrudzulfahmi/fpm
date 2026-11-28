import { Link } from '@inertiajs/react';
import CbtLayout from '../../Layouts/CbtLayout';

const STATE_COPY = {
    siap: { label: 'Siap dikerjakan', className: 'cbt-badge--ok' },
    berjalan: { label: 'Sedang dikerjakan', className: 'cbt-badge--gold' },
    selesai: { label: 'Sudah selesai', className: 'cbt-badge--muted' },
    menunggu: { label: 'Menunggu hasil babak sebelumnya', className: 'cbt-badge--muted' },
    'tidak-lolos': { label: 'Tidak lolos ke babak ini', className: 'cbt-badge--danger' },
    belum: { label: 'Belum dibuka', className: 'cbt-badge--gold' },
    tutup: { label: 'Sudah ditutup', className: 'cbt-badge--muted' },
    nonaktif: { label: 'Nonaktif', className: 'cbt-badge--danger' },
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
            <section className="cbt-idcard">
                <p className="cbt-eyebrow cbt-eyebrow--gold">Peserta</p>
                <h1>{participant?.name}</h1>
                <p>{[participant?.school, participant?.competition].filter(Boolean).join(' · ')}</p>
                <div className="cbt-idcard__foot">
                    {participant?.nisn && <span>NISN {participant.nisn}</span>}
                    <span>Akses portal ujian olimpiade</span>
                </div>
            </section>

            <section className="cbt-section">
                <div className="cbt-section__head">
                    <h2>Mapel ujian</h2>
                    {subjects.length > 0 && <span className="cbt-small cbt-muted">{subjects.length} mata pelajaran</span>}
                </div>

                {subjects.length === 0 ? (
                    <div className="cbt-panel">
                        <p className="cbt-empty">Belum ada mapel ujian yang dibuka panitia.</p>
                    </div>
                ) : (
                    <div>
                        {subjects.map((subject) => (
                            <section key={subject.id} className="cbt-subject">
                                <div className="cbt-subject__head">
                                    <div>
                                        <p className="cbt-subject__name">{subject.name}</p>
                                        {subject.description && (
                                            <p className="cbt-subject__sub">{subject.description}</p>
                                        )}
                                    </div>
                                </div>

                                <ul>
                                    {subject.rounds.map((round) => {
                                        const emptyBank = round.state === 'siap' && round.question_count === 0;
                                        const state = emptyBank
                                            ? { label: 'Soal menyusul', className: 'cbt-badge--gold' }
                                            : STATE_COPY[round.state] ?? {
                                                  label: round.state,
                                                  className: 'cbt-badge--muted',
                                              };
                                        const attempt = round.attempt;

                                        return (
                                            <li key={round.id} className="cbt-row">
                                                <div>
                                                    <p className="cbt-row__title">
                                                        <span className="cbt-tnum cbt-muted">
                                                            {round.sort_order}.
                                                        </span>{' '}
                                                        {round.name}
                                                    </p>
                                                    <p className="cbt-row__meta">
                                                        {round.questions_to_serve} soal · {round.duration_minutes} menit
                                                        {round.qualifiers_limit
                                                            ? ` · ${round.qualifiers_limit} peserta lolos`
                                                            : ''}
                                                    </p>
                                                    <p className="cbt-row__meta">
                                                        {round.opens_at
                                                            ? `Buka ${fmt(round.opens_at)}`
                                                            : 'Jadwal menyusul'}
                                                        {round.closes_at ? ` · tutup ${fmt(round.closes_at)}` : ''}
                                                    </p>

                                                    {attempt && round.state === 'selesai' && (
                                                        <p className="cbt-scoreline">
                                                            Nilai <strong>{attempt.score}</strong> · benar{' '}
                                                            {attempt.correct_count}/{attempt.total_questions}
                                                            {round.results_published_at
                                                                ? ''
                                                                : ' · menunggu pengumuman panitia'}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="cbt-row__aside">
                                                    <span className={`cbt-badge ${state.className}`}>{state.label}</span>

                                                    <div className="cbt-btnrow">
                                                        {round.state === 'siap' && !emptyBank && (
                                                            <Link
                                                                href={`/olimpiade/babak/${round.id}`}
                                                                className="cbt-btn cbt-btn--sm"
                                                            >
                                                                Buka babak
                                                            </Link>
                                                        )}

                                                        {round.state === 'berjalan' && attempt && (
                                                            <Link
                                                                href={`/olimpiade/ujian/${attempt.token}`}
                                                                className="cbt-btn cbt-btn--gold cbt-btn--sm"
                                                            >
                                                                Lanjutkan ujian
                                                            </Link>
                                                        )}

                                                        {round.state === 'selesai' && attempt && (
                                                            <Link
                                                                href={`/olimpiade/hasil/${attempt.token}`}
                                                                className="cbt-btn cbt-btn--sm"
                                                            >
                                                                Lihat hasil
                                                            </Link>
                                                        )}
                                                    </div>
                                                </div>
                                            </li>
                                        );
                                    })}

                                    {subject.rounds.length === 0 && (
                                        <li className="cbt-empty">Babak belum disiapkan panitia.</li>
                                    )}
                                </ul>
                            </section>
                        ))}
                    </div>
                )}
            </section>
        </CbtLayout>
    );
}
