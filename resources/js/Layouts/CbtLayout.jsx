import { Head, Link, router, usePage } from '@inertiajs/react';

/**
 * Kerangka portal CBT Olimpiade.
 *
 * Tanpa sidebar dan tanpa menu situs utama: peserta lomba hanya melihat
 * identitas event, nama peserta, dan tombol keluar. Tampilan memakai kelas
 * .cbt-* dari resources/css/cbt.css supaya seragam dengan situs FPM.
 */
export default function CbtLayout({ title, children, wide = false }) {
    const { cbt_participant: participant, event } = usePage().props;
    const eventName = event?.event_name ?? 'Festival Pelajar Muslim';
    const wrap = wide ? 'cbt-wrap cbt-wrap--wide' : 'cbt-wrap';

    const logout = () => {
        router.post('/olimpiade/keluar');
    };

    return (
        <>
            <Head title={title ? `${title} — CBT Olimpiade` : 'CBT Olimpiade'} />

            <div className="cbt-app">
                <header className="cbt-head">
                    <div className={`${wrap} cbt-head__inner`}>
                        <Link href="/olimpiade" className="cbt-brand">
                            <span className="cbt-brand__mark" aria-hidden="true">
                                FPM
                            </span>
                            <span className="cbt-brand__text">
                                <span>CBT Olimpiade</span>
                                <strong>
                                    {eventName}
                                    {event?.year ? ` ${event.year}` : ''}
                                </strong>
                            </span>
                        </Link>

                        {participant ? (
                            <div className="cbt-head__user">
                                <div className="cbt-head__who">
                                    <strong>{participant.school}</strong>
                                    {participant.nisn ? <span>NISN {participant.nisn}</span> : null}
                                </div>
                                <button type="button" onClick={logout} className="cbt-btn cbt-btn--light cbt-btn--sm">
                                    Keluar
                                </button>
                            </div>
                        ) : null}
                    </div>
                </header>

                <main className={`${wrap} cbt-main`}>{children}</main>

                <footer className="cbt-foot">
                    <div className="cbt-wrap cbt-foot__inner">
                        <p>
                            Portal ujian olimpiade {eventName}
                            {event?.year ? ` ${event.year}` : ''} · SMKS Islam 1 Kota Blitar
                        </p>
                        <p>Bantuan panitia: WhatsApp 0856-0858-9057</p>
                    </div>
                </footer>
            </div>
        </>
    );
}
