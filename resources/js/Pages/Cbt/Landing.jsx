import { Link } from '@inertiajs/react';
import CbtLayout from '../../Layouts/CbtLayout';
import { subjectTheme } from '../../lib/olympiadTheme';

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

/**
 * Landing portal CBT: ringkas, tanpa undian, tanpa menu situs utama.
 * Tujuannya cuma dua: menjelaskan alur babak dan mengantar peserta ke login.
 */
export default function CbtLanding({ schedule = [] }) {
    return (
        <CbtLayout title="Portal Ujian">
            <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-800 px-6 py-10 text-white shadow-xl sm:px-10">
                <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-emerald-200/80">
                    Computer Based Test
                </p>
                <h1 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">
                    Portal Ujian Olimpiade
                </h1>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-emerald-50/85">
                    Ujian dikerjakan di halaman ini, terpisah dari portal pendaftaran. Masuk memakai username dan
                    password yang diberikan panitia.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                    <Link
                        href="/olimpiade/masuk"
                        className="rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-emerald-950 shadow-sm hover:bg-emerald-50"
                    >
                        Masuk ujian
                    </Link>
                    <a
                        href="https://wa.me/6285608589057"
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-xl bg-white/10 px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 hover:bg-white/20"
                    >
                        Tanya panitia
                    </a>
                </div>
            </section>

            <section className="mt-6 grid gap-3 sm:grid-cols-3">
                {[
                    ['1', 'Masuk dengan akun panitia', 'Username & password dikirim panitia ke sekolah atau peserta.'],
                    ['2', 'Kerjakan babak yang dibuka', 'Penyisihan lebih dulu, final untuk peserta yang lolos.'],
                    ['3', 'Lihat hasil setelah diumumkan', 'Nilai dan peringkat muncul setelah panitia mengumumkan babak.'],
                ].map(([no, title, body]) => (
                    <div key={no} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-900 text-xs font-bold text-white">
                            {no}
                        </span>
                        <p className="mt-2 text-sm font-bold text-slate-900">{title}</p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">{body}</p>
                    </div>
                ))}
            </section>

            <section className="mt-6">
                <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">Mapel & babak</h2>

                {schedule.length === 0 ? (
                    <p className="mt-3 rounded-2xl bg-white px-4 py-6 text-sm text-slate-500 shadow-sm ring-1 ring-slate-200">
                        Jadwal ujian belum dibuka. Pantau pengumuman panitia.
                    </p>
                ) : (
                    <div className="mt-3 space-y-3">
                        {schedule.map((subject) => {
                            const theme = subjectTheme(subject.name);

                            return (
                                <div key={subject.id} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
                                    <div className={`flex items-center justify-between gap-3 bg-gradient-to-r ${theme.gradient} px-4 py-3 text-white`}>
                                        <div>
                                            <p className="text-sm font-bold">{subject.name}</p>
                                            {subject.competition && (
                                                <p className="text-[11px] text-white/75">{subject.competition}</p>
                                            )}
                                        </div>
                                        <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ring-1 ring-white/25">
                                            {subject.rounds.length} babak
                                        </span>
                                    </div>

                                    <ul className="divide-y divide-slate-100">
                                        {subject.rounds.map((round, index) => (
                                            <li key={`${subject.id}-${index}`} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                                                <div>
                                                    <p className="text-sm font-semibold text-slate-800">{round.name}</p>
                                                    <p className="text-[11px] text-slate-500">
                                                        {round.questions} soal · {round.duration} menit
                                                        {round.qualifiers ? ` · ${round.qualifiers} peserta lolos` : ''}
                                                    </p>
                                                </div>
                                                <p className="text-[11px] font-medium text-slate-500">
                                                    {fmtWindow(round.opens_at)
                                                        ? `Dibuka ${fmtWindow(round.opens_at)}`
                                                        : 'Jadwal menyusul'}
                                                </p>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>

            <p className="mt-6 rounded-2xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900 ring-1 ring-amber-200">
                Simpan username dan password Anda. Bila hilang, minta reset ke panitia lewat WhatsApp
                0856-0858-9057. Jangan membagikan akun kepada peserta lain.
            </p>
        </CbtLayout>
    );
}
