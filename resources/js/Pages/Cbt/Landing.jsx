import { Link } from '@inertiajs/react';
import CbtLayout from '../../Layouts/CbtLayout';

function fmtWindow(value) {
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

const STEPS = [
    ['1', 'Masuk dengan akun peserta', 'Username & password dikirim panitia ke sekolah atau peserta.'],
    ['2', 'Kerjakan babak yang dibuka', 'Penyisihan lebih dulu, final untuk peserta yang lolos.'],
    ['3', 'Lihat hasil setelah diumumkan', 'Nilai dan peringkat muncul setelah panitia mengumumkan babak.'],
];

/**
 * Landing portal CBT: ringkas, tanpa undian, tanpa menu situs utama.
 * Tujuannya cuma dua: menjelaskan alur babak dan mengantar peserta ke login.
 */
export default function CbtLanding({ schedule = [], guestTest = null }) {
    const totalRounds = schedule.reduce((sum, subject) => sum + (subject.rounds?.length ?? 0), 0);

    return (
        <CbtLayout title="Portal Ujian">
            <section className="cbt-hero">
                <div className="cbt-hero__grid">
                    <div>
                        <p className="cbt-eyebrow cbt-eyebrow--gold">Computer Based Test</p>
                        <h1>
                            Portal Ujian <em>Olimpiade</em>
                        </h1>
                        <p className="cbt-hero__lead">
                            Ujian dikerjakan di halaman ini, terpisah dari portal pendaftaran. Masuk memakai username
                            dan password yang diberikan panitia.
                        </p>
                        <div className="cbt-btnrow">
                            <Link href="/olimpiade/masuk" className="cbt-btn cbt-btn--gold">
                                Masuk ujian
                            </Link>
                            {guestTest && (
                                <a href={guestTest} className="cbt-btn cbt-btn--outline">
                                    Coba ujian (mode uji)
                                </a>
                            )}
                            <a
                                href="https://wa.me/6285608589057"
                                target="_blank"
                                rel="noreferrer"
                                className="cbt-btn cbt-btn--light"
                            >
                                Tanya panitia
                            </a>
                        </div>
                        <div className="cbt-hero__facts">
                            <span>
                                <strong>{schedule.length}</strong> mata pelajaran
                            </span>
                            <span>
                                <strong>{totalRounds}</strong> babak ujian
                            </span>
                            <span>Nilai resmi dari panitia</span>
                        </div>
                    </div>

                    <aside className="cbt-hero__art" aria-hidden="true">
                        <div className="cbt-pass">
                            <p className="cbt-pass__label">Kartu peserta</p>
                            <p className="cbt-pass__title">Ujian Olimpiade</p>
                            <dl className="cbt-pass__rows">
                                <div>
                                    <dt>Mata pelajaran</dt>
                                    <dd>{schedule.length}</dd>
                                </div>
                                <div>
                                    <dt>Babak</dt>
                                    <dd>{totalRounds}</dd>
                                </div>
                                <div>
                                    <dt>Akses</dt>
                                    <dd className="cbt-pass__text">Akun peserta</dd>
                                </div>
                            </dl>
                            <p className="cbt-pass__foot">Bawa username &amp; password saat ujian</p>
                        </div>
                    </aside>
                </div>
            </section>

            <section className="cbt-section">
                <div className="cbt-section__head">
                    <h2>Alur pengerjaan</h2>
                </div>
                <div className="cbt-steps">
                    {STEPS.map(([no, title, body]) => (
                        <div key={no} className="cbt-step">
                            <span className="cbt-step__num">{no}</span>
                            <h3>{title}</h3>
                            <p>{body}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="cbt-section">
                <div className="cbt-section__head">
                    <h2>Mapel &amp; babak</h2>
                </div>

                {schedule.length === 0 ? (
                    <div className="cbt-panel">
                        <p className="cbt-empty">Jadwal ujian belum dibuka. Pantau pengumuman panitia.</p>
                    </div>
                ) : (
                    <div>
                        {schedule.map((subject) => (
                            <article key={subject.id} className="cbt-subject">
                                <div className="cbt-subject__head">
                                    <div>
                                        <p className="cbt-subject__name">{subject.name}</p>
                                        {subject.competition && (
                                            <p className="cbt-subject__sub">{subject.competition}</p>
                                        )}
                                    </div>
                                    <span className="cbt-badge cbt-badge--muted">
                                        {subject.rounds?.length ?? 0} babak
                                    </span>
                                </div>

                                <ul>
                                    {(subject.rounds ?? []).map((round, index) => (
                                        <li key={`${subject.id}-${index}`} className="cbt-roundline">
                                            <div>
                                                <p className="cbt-roundline__name">{round.name}</p>
                                                <p className="cbt-roundline__meta">
                                                    {round.questions} soal · {round.duration} menit
                                                    {round.qualifiers
                                                        ? ` · ${round.qualifiers} peserta lolos`
                                                        : ''}
                                                </p>
                                            </div>
                                            <p className="cbt-roundline__time">
                                                {fmtWindow(round.opens_at)
                                                    ? `Dibuka ${fmtWindow(round.opens_at)}`
                                                    : 'Jadwal menyusul'}
                                            </p>
                                        </li>
                                    ))}

                                    {(subject.rounds?.length ?? 0) === 0 && (
                                        <li className="cbt-empty">Babak belum disiapkan panitia.</li>
                                    )}
                                </ul>
                            </article>
                        ))}
                    </div>
                )}
            </section>

            <p className="cbt-notice cbt-section">
                Simpan username dan password Anda. Bila hilang, minta reset ke panitia lewat WhatsApp
                0856-0858-9057. Jangan membagikan akun kepada peserta lain.
            </p>
        </CbtLayout>
    );
}
