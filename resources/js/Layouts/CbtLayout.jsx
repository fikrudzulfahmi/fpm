import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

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
    const [stuck, setStuck] = useState(false);

    useEffect(() => {
        const onScroll = () => setStuck(window.scrollY > 8);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });

        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const logout = () => {
        router.post('/olimpiade/keluar');
    };

    return (
        <>
            <Head title={title ? `${title} — CBT Olimpiade` : 'CBT Olimpiade'} />

            <div className="cbt-app">
                <header className={`cbt-head${stuck ? ' is-stuck' : ''}`}>
                    <div className={`${wrap} cbt-head__inner`}>
                        <Link href="/olimpiade" className="cbt-brand">
                            <img
                                src="/branding/logo-mark-light.png"
                                alt="Logo Festival Pelajar Muslim"
                                className="cbt-brand__logo"
                                width="38"
                                height="47"
                            />
                            <span className="cbt-brand__text">
                                <span>CBT Olimpiade</span>
                                <strong>
                                    {eventName}
                                    {event?.year ? ` ${event.year}` : ''}
                                </strong>
                            </span>
                        </Link>

                        {!participant && (
                            <span className="cbt-btn cbt-btn--light cbt-btn--sm" style={{ cursor: 'default' }}>
                                Mode uji coba
                            </span>
                        )}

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
                        <p>
                            Bantuan panitia:{' '}
                            <a href="https://wa.me/628568589057" target="_blank" rel="noreferrer">
                                WhatsApp 0856-0858-9057
                            </a>
                        </p>
                    </div>
                </footer>
            </div>
        </>
    );
}
