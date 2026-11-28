import { Head, Link, router, usePage } from '@inertiajs/react';

/**
 * Kerangka portal CBT Olimpiade.
 *
 * Sengaja tanpa sidebar dan tanpa menu situs utama: peserta lomba hanya melihat
 * identitas event, nama peserta, dan tombol keluar. Portal ini hidup di /olimpiade
 * agar tidak tercampur dengan portal sekolah/panitia.
 */
export default function CbtLayout({ title, children, wide = false }) {
    const { cbt_participant: participant, event } = usePage().props;

    const logout = () => {
        router.post('/olimpiade/keluar');
    };

    return (
        <>
            <Head title={title ? `${title} — CBT Olimpiade` : 'CBT Olimpiade'} />

            <div className="flex min-h-screen flex-col bg-slate-50">
                <header className="border-b border-emerald-900/10 bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-900 text-white">
                    <div
                        className={`mx-auto flex w-full items-center justify-between gap-3 px-4 py-3 sm:px-6 ${
                            wide ? 'max-w-6xl' : 'max-w-4xl'
                        }`}
                    >
                        <Link href="/olimpiade" className="flex items-center gap-3">
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-sm font-black ring-1 ring-white/20">
                                FPM
                            </span>
                            <span>
                                <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-emerald-200/80">
                                    CBT Olimpiade
                                </span>
                                <span className="block text-sm font-semibold leading-tight">
                                    {event?.event_name ?? 'Festival Pelajar Muslim'}
                                    {event?.year ? ` ${event.year}` : ''}
                                </span>
                            </span>
                        </Link>

                        {participant ? (
                            <div className="flex items-center gap-3">
                                <div className="hidden text-right sm:block">
                                    <p className="text-xs font-semibold leading-tight">{participant.name}</p>
                                    <p className="text-[10px] text-emerald-200/80">{participant.school}</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={logout}
                                    className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold ring-1 ring-white/25 hover:bg-white/20"
                                >
                                    Keluar
                                </button>
                            </div>
                        ) : (
                            <Link
                                href="/olimpiade/masuk"
                                className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-emerald-900 hover:bg-emerald-50"
                            >
                                Masuk ujian
                            </Link>
                        )}
                    </div>
                </header>

                <main className={`mx-auto w-full flex-1 px-4 py-6 sm:px-6 ${wide ? 'max-w-6xl' : 'max-w-4xl'}`}>
                    {children}
                </main>

                <footer className="border-t border-slate-200 bg-white">
                    <div className="mx-auto flex w-full max-w-4xl flex-col gap-1 px-4 py-4 text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                        <p>
                            Portal ujian olimpiade {event?.event_name ?? 'Festival Pelajar Muslim'}
                            {event?.year ? ` ${event.year}` : ''}.
                        </p>
                        <p>Bantuan panitia: WhatsApp 0856-0858-9057</p>
                    </div>
                </footer>
            </div>
        </>
    );
}
