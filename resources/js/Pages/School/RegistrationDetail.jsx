import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout';
import StatusBadge, { DocumentStatusBadge } from '../../Components/StatusBadge';
import { formatDate, formatDateTime } from '../../lib/format';

function Info({ label, children }) {
    return (
        <div>
            <dt className="text-xs uppercase tracking-wide text-slate-400">{label}</dt>
            <dd className="mt-0.5 text-sm text-slate-800">{children ?? '-'}</dd>
        </div>
    );
}

export default function RegistrationDetail({ registration, enable_certificates, publish_scores, cbt }) {
    const r = registration ?? {};
    const participants = r.participants ?? [];
    const isApproved = r.status === 'approved';
    const letterMissing = Boolean(r.letter_missing) || !r.has_letter;
    const letterForm = useForm({ letter: null });

    const submitLetter = (e) => {
        e.preventDefault();
        letterForm.post(`/pendaftaran/${r.id}/surat`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => letterForm.reset('letter'),
        });
    };

    return (
        <AppLayout title="Detail Pendaftaran">
            <Head title={`Pendaftaran #${r.id}`} />

            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                <div>
                    <Link href="/dashboard" className="text-sm font-medium text-slate-500 hover:text-slate-800">
                        ← Kembali ke dashboard
                    </Link>
                    <h2 className="mt-1 text-xl font-bold text-slate-900">
                        {r.competition?.name ?? 'Lomba'}
                        {r.group_name ? ` — ${r.group_name}` : ''}
                    </h2>
                    <p className="text-sm text-slate-500">
                        Kode pendaftaran #{r.id} · didaftarkan {formatDate(r.created_at)}
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={r.status} />
                    {cbt && isApproved && (
                        <>
                            <a
                                href={cbt.pdf}
                                className="rounded-lg bg-[#064b3d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#05231e]"
                            >
                                Unduh kartu akun CBT
                            </a>
                            <a
                                href={cbt.url}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-lg border border-[#064b3d] bg-white px-4 py-2 text-sm font-semibold text-[#064b3d] hover:bg-[#064b3d]/5"
                            >
                                Lihat &amp; cetak kartu
                            </a>
                        </>
                    )}
                </div>
            </div>

            {r.status === 'rejected' && r.rejection_reason && (
                <div className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3">
                    <p className="text-sm font-semibold text-rose-900">Pendaftaran ditolak</p>
                    <p className="mt-1 text-sm text-rose-800">{r.rejection_reason}</p>
                    {r.competition?.is_open && (
                        <Link
                            href="/daftar"
                            className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-rose-700 px-3 py-2 text-sm font-semibold text-white hover:bg-rose-800"
                        >
                            Perbaiki &amp; daftarkan ulang
                        </Link>
                    )}
                </div>
            )}

            <div className="grid gap-5 lg:grid-cols-3">
                <div className="space-y-5 lg:col-span-2">
                    <section className="panel panel--pad">
                        <h3 className="panel__title mb-3">Data Peserta</h3>

                        <div className="overflow-x-auto">
                            <table className="data-table">
                                <thead>
                                    <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                                        <th className="py-2 pr-3 font-semibold">#</th>
                                        <th className="py-2 pr-3 font-semibold">NISN</th>
                                        <th className="py-2 pr-3 font-semibold">Nama</th>
                                        <th className="py-2 pr-3 font-semibold">L/P</th>
                                        <th className="py-2 font-semibold">Tanggal Lahir</th>
                                    </tr>
                                </thead>
                                <tbody className="data-table__body">
                                    {participants.map((p, i) => (
                                        <tr key={p.id ?? p.nisn}>
                                            <td className="py-2 pr-3 text-slate-400">{i + 1}</td>
                                            <td className="py-2 pr-3 font-mono text-xs text-slate-600">{p.nisn}</td>
                                            <td className="py-2 pr-3 font-medium text-slate-900">{p.full_name}</td>
                                            <td className="py-2 pr-3 text-slate-600">{p.gender}</td>
                                            <td className="py-2 text-slate-600">
                                                {p.birth_date ? formatDate(p.birth_date) : '-'}
                                            </td>
                                        </tr>
                                    ))}
                                    {participants.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="py-4 text-center text-slate-400">
                                                Tidak ada data peserta.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    <section className="panel panel--pad">
                        <h3 className="panel__title mb-3">
                            Hasil Pemeriksaan Dokumen
                        </h3>
                        <div className="flex flex-wrap items-center gap-2">
                            <DocumentStatusBadge status={r.ai_status} />
                            {r.verified_at && (
                                <span className="text-xs text-slate-500">
                                    dicek {formatDateTime(r.verified_at)}
                                </span>
                            )}
                        </div>
                        <p className="mt-3 whitespace-pre-line rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
                            {r.ai_notes ||
                                (r.ai_status === 'pending'
                                    ? 'Surat rekomendasi belum diperiksa panitia. Hasil akan tampil di halaman ini.'
                                    : 'Belum ada catatan dari pemeriksaan dokumen.')}
                        </p>
                    </section>
                </div>

                <div className="space-y-5">
                    <section className="panel panel--pad">
                        <h3 className="panel__title mb-3">Rincian</h3>
                        <dl className="space-y-3">
                            <Info label="Sekolah">
                                {r.school?.school_name}
                                {r.school?.npsn ? ` (${r.school.npsn})` : ''}
                            </Info>
                            <Info label="Cabang Lomba">
                                {r.competition?.name}
                                <span className="ml-1 text-xs text-slate-500">
                                    {r.competition?.category_type === 'group' ? '· beregu' : '· individu'}
                                </span>
                            </Info>
                            {r.group_name && <Info label="Nama Grup">{r.group_name}</Info>}
                            <Info label="Pendamping">{r.companion_name}</Info>
                            <Info label="WhatsApp">{r.companion_phone}</Info>
                            <Info label="Surat Rekomendasi">
                                {r.has_letter && !r.letter_missing ? (
                                    <a
                                        href={`/pendaftaran/${r.id}/surat`}
                                        target="_blank"
                                        rel="noopener"
                                        className="text-emerald-700 underline decoration-emerald-300 underline-offset-2 hover:text-emerald-800"
                                    >
                                        Lihat surat
                                    </a>
                                ) : r.letter_missing ? (
                                    <span className="text-rose-600">Berkas hilang dari server — unggah ulang</span>
                                ) : (
                                    <span className="text-rose-600">Belum ada</span>
                                )}
                            </Info>
                            <Info label="Event">
                                {r.event?.event_name}
                                {r.event?.year ? ` ${r.event.year}` : ''}
                            </Info>
                        </dl>
                    </section>

                    <section className="panel panel--pad">
                        <h3 className="panel__title mb-3">Unggah Ulang Surat Rekomendasi</h3>
                        {letterMissing ? (
                            <p className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
                                Surat rekomendasi untuk pendaftaran ini tidak ada di server. Unggah berkas baru
                                agar panitia bisa memeriksa dokumennya.
                            </p>
                        ) : (
                            <p className="mb-3 text-sm text-slate-600">
                                Ganti surat rekomendasi bila berkas sebelumnya salah atau tidak terbaca.
                            </p>
                        )}
                        <form onSubmit={submitLetter} className="space-y-3">
                            <input
                                type="file"
                                name="letter"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => letterForm.setData('letter', e.target.files?.[0] ?? null)}
                                className={`block w-full cursor-pointer rounded-lg border bg-white px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-slate-700 hover:file:bg-slate-200 ${
                                    letterForm.errors.letter ? 'border-rose-400' : 'border-slate-300'
                                }`}
                            />
                            <p className="text-xs text-slate-500">Format PDF/JPG/PNG, maksimal 5 MB.</p>
                            {letterForm.errors.letter && (
                                <p className="text-xs font-medium text-rose-600">{letterForm.errors.letter}</p>
                            )}
                            <button
                                type="submit"
                                disabled={letterForm.processing || !letterForm.data.letter}
                                className="rounded-lg px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
                                style={{ backgroundColor: 'var(--primary-color, #064b3d)' }}
                            >
                                {letterForm.processing ? 'Mengunggah…' : 'Unggah surat'}
                            </button>
                        </form>
                    </section>

                    <section className="panel panel--pad">
                        <h3 className="panel__title mb-3">Nilai</h3>

                        {publish_scores ? (
                            r.score ? (
                                <div className="flex items-end gap-4">
                                    <div>
                                        <p className="text-xs text-slate-400">Nilai</p>
                                        <p className="text-3xl font-black text-slate-900">
                                            {r.score.score_value ?? '-'}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-400">Peringkat</p>
                                        <p className="text-2xl font-bold text-slate-700">
                                            {r.score.rank ? `#${r.score.rank}` : '-'}
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-sm text-slate-500">Belum ada nilai.</p>
                            )
                        ) : (
                            <p className="text-sm text-slate-500">Nilai belum dipublikasikan panitia.</p>
                        )}
                    </section>

                    <section className="panel panel--pad">
                        <h3 className="panel__title mb-3">Sertifikat</h3>

                        {enable_certificates ? (
                            isApproved ? (
                                <a
                                    href={`/sertifikat/${r.id}`}
                                    className="inline-flex w-full items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-95"
                                    style={{ backgroundColor: 'var(--secondary-color, #f3d95b)' }}
                                >
                                    Unduh Sertifikat
                                </a>
                            ) : (
                                <p className="text-sm text-slate-500">
                                    Sertifikat hanya tersedia untuk pendaftaran yang disetujui.
                                </p>
                            )
                        ) : (
                            <p className="text-sm text-slate-500">Sertifikat belum dibuka panitia.</p>
                        )}
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
