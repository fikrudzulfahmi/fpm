import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '../../../Layouts/AppLayout';
import DataTable from '../../../Components/DataTable';
import ConfirmDialog from '../../../Components/ConfirmDialog';
import StatusBadge from '../../../Components/StatusBadge';
import AdminStatCard from '../../../Components/AdminStatCard';

function copyText(text) {
    if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
    }
}

export default function ParticipantShow({ event, competition, registrations = [], stats = {}, is_cbt: isCbt = false }) {
    const [askAction, setAskAction] = useState(false);
    const [resetting, setResetting] = useState(false);
    const isGroup = competition?.category_type === 'group';

    const runAction = () => {
        setAskAction(false);

        if (isCbt) {
            router.post(
                `/admin/peserta-lomba/${competition.id}/akun-cbt`,
                { reset: resetting },
                { preserveScroll: true }
            );
            setResetting(false);

            return;
        }

        router.post(`/admin/peserta-lomba/${competition.id}/undian`, {}, { preserveScroll: true });
    };

    const cbtColumn = {
        key: 'cbt',
        label: 'Akun CBT',
        render: (r) => {
            if (!r.cbt || r.cbt.length === 0) {
                return <span className="text-xs text-slate-400">Belum ada anggota</span>;
            }

            if (!r.cbt_ready) {
                return (
                    <span className="badge--status badge--pending">
                        Belum dibuat ({r.cbt.filter((c) => c.username).length}/{r.cbt.length})
                    </span>
                );
            }

            return (
                <div className="space-y-1">
                    {r.cbt.map((account) => (
                        <div key={account.id} className="flex flex-wrap items-center gap-1.5 text-xs">
                            <span className="font-mono font-semibold text-slate-800">{account.username}</span>
                            <span className="text-slate-400">/</span>
                            <span className="font-mono text-slate-700">{account.password}</span>
                            <button
                                type="button"
                                onClick={() => copyText(`Username: ${account.username}\nPassword: ${account.password}\nPortal: /olimpiade`)}
                                className="rounded border border-slate-300 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-50"
                            >
                                Salin
                            </button>
                        </div>
                    ))}
                </div>
            );
        },
    };

    return (
        <AppLayout title={`Peserta ${competition?.name ?? ''}`}>
            <Head title={`Peserta ${competition?.name ?? ''}`} />

            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <Link href="/admin/peserta-lomba" className="text-sm font-semibold text-slate-600 hover:text-slate-900">
                    ← Semua cabang
                </Link>
                <div className="flex flex-wrap gap-2">
                    {!isCbt && (
                        <a
                            href={`/admin/peserta-lomba/${competition.id}/cetak-urutan`}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        >
                            Cetak urutan tampil
                        </a>
                    )}
                    {isCbt && (
                        <>
                            <a
                                href={`/admin/peserta-lomba/${competition.id}/cetak-akun`}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-lg border border-[#064b3d] bg-white px-4 py-2 text-sm font-semibold text-[#064b3d] hover:bg-[#064b3d]/5"
                            >
                                Cetak akun CBT
                            </a>
                            <a
                                href={`/admin/peserta-lomba/${competition.id}/cetak-kartu`}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-lg border border-[#064b3d] bg-[#064b3d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#05231e]"
                            >
                                Cetak kartu akun
                            </a>
                        </>
                    )}
                    {isCbt && (
                        <button
                            type="button"
                            onClick={() => {
                                setResetting(true);
                                setAskAction(true);
                            }}
                            disabled={(stats.approved ?? 0) === 0}
                            className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-40"
                        >
                            Reset password CBT
                        </button>
                    )}
                    {(!isCbt || (stats.cbt_accounts ?? 0) < (stats.cbt_participants ?? 0)) && (
                        <button
                            type="button"
                            onClick={() => {
                                setResetting(false);
                                setAskAction(true);
                            }}
                            disabled={(stats.approved ?? 0) === 0}
                            className="rounded-lg bg-[#064b3d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0a5b4a] disabled:opacity-40"
                        >
                            {isCbt ? 'Buat akun CBT' : 'Undi urutan tampil'}
                        </button>
                    )}
                </div>
            </div>

            <div className="page-head-row">
                <div>
                    <h1 className="page-title">{competition?.name}</h1>
                    <p className="page-sub">
                        {isGroup ? 'Kelompok' : 'Individu'}
                        {competition?.gender_mode === 'separate' ? ' · Putra & Putri' : ''}
                        {' · kuota '}
                        {competition?.global_quota} {isGroup ? 'grup' : 'peserta'}
                        {competition?.school_quota ? ` · maks. ${competition.school_quota} per sekolah` : ''}
                    </p>
                    {isCbt && (
                        <p className="mt-1 text-xs text-emerald-800">
                            Cabang ini memakai CBT. Peserta login di <span className="font-mono">/olimpiade</span> memakai
                            username & password di tabel bawah — bukan nomor undian.
                        </p>
                    )}
                </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <AdminStatCard
                    label="Total peserta"
                    value={stats.total ?? 0}
                    hint={`Kuota ${competition?.global_quota ?? 0}`}
                    icon="users"
                />
                <AdminStatCard
                    label="Disetujui"
                    value={stats.approved ?? 0}
                    hint={isCbt ? 'Boleh ikut CBT' : 'Boleh dinilai'}
                    icon="check"
                />
                <AdminStatCard
                    label="Menunggu verifikasi"
                    value={stats.pending ?? 0}
                    hint={(stats.pending ?? 0) > 0 ? 'Perlu ditinjau panitia' : 'Semua sudah ditinjau'}
                    icon="clock"
                    tone="amber"
                />
                <AdminStatCard
                    label={isCbt ? 'Akun CBT' : 'Sudah dapat nomor'}
                    value={isCbt ? stats.cbt_accounts ?? 0 : stats.drawn ?? 0}
                    hint={`dari ${isCbt ? stats.cbt_participants ?? 0 : stats.approved ?? 0} ${
                        isCbt ? 'peserta' : 'peserta disetujui'
                    }`}
                    icon={isCbt ? 'book' : 'flag'}
                    bar={
                        (isCbt ? stats.cbt_participants ?? 0 : stats.approved ?? 0) > 0
                            ? Math.round(
                                  ((isCbt ? stats.cbt_accounts ?? 0 : stats.drawn ?? 0) /
                                      (isCbt ? stats.cbt_participants ?? 1 : stats.approved ?? 1)) *
                                      100
                              )
                            : 0
                    }
                />
            </div>

            <DataTable
                className="mt-6"
                title="Daftar peserta"
                subtitle={
                    isCbt
                        ? 'Bagikan username & password ke peserta lewat sekolah. Password hanya bisa dilihat panitia.'
                        : 'Nomor tampil diisi lewat undian; peserta tanpa nomor tampil di urutan bawah.'
                }
                columns={[
                    isCbt
                        ? cbtColumn
                        : {
                              key: 'no',
                              label: 'No. tampil',
                              align: 'center',
                              width: 92,
                              render: (r) =>
                                  r.performance_number ? (
                                      <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-[#064b3d] px-2 text-sm font-bold text-white">
                                          {r.performance_number}
                                      </span>
                                  ) : (
                                      <span className="text-xs text-slate-400">—</span>
                                  ),
                          },
                    {
                        key: 'name',
                        label: isGroup ? 'Nama grup' : 'Nama peserta',
                        render: (r) => (
                            <>
                                <p className="font-semibold text-slate-900">{r.display_name}</p>
                                <p className="text-xs text-slate-500">
                                    {r.gender_label ? `${r.gender_label} · ` : ''}
                                    {isGroup ? `${r.participant_count} anggota` : r.nisn_list?.[0] ?? 'NISN belum ada'}
                                </p>
                            </>
                        ),
                    },
                    {
                        key: 'school',
                        label: 'Sekolah',
                        render: (r) => (
                            <>
                                <p>{r.school ?? '-'}</p>
                                <p className="text-xs text-slate-500">NPSN {r.npsn ?? '-'}</p>
                            </>
                        ),
                    },
                    ...(isGroup
                        ? [
                              {
                                  key: 'members',
                                  label: 'Anggota',
                                  render: (r) => (
                                      <span className="text-xs text-slate-600">
                                          {(r.members ?? []).join(', ') || '—'}
                                      </span>
                                  ),
                              },
                          ]
                        : []),
                    {
                        key: 'status',
                        label: 'Status',
                        render: (r) => <StatusBadge status={r.status} />,
                    },
                    {
                        key: 'actions',
                        label: 'Aksi',
                        align: 'right',
                        render: (r) => (
                            <Link
                                href={`/admin/pendaftaran/${r.id}`}
                                className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                Lihat pendaftaran
                            </Link>
                        ),
                    },
                ]}
                rows={registrations}
                rowKey={(r) => r.id}
                paginationLabel="peserta"
                empty="Belum ada peserta pada cabang ini."
            />

            <ConfirmDialog
                open={askAction}
                title={
                    isCbt
                        ? `${resetting ? 'Reset password' : 'Buat akun'} CBT ${competition?.name ?? ''}?`
                        : `Undi urutan ${competition?.name ?? ''}?`
                }
                message={
                    isCbt
                        ? resetting
                            ? 'Password seluruh peserta yang disetujui akan diganti baru. Bagikan ulang kredensial setelah proses selesai.'
                            : 'Akun CBT dibuat untuk seluruh peserta yang disetujui. Peserta yang sudah punya akun tidak diubah.'
                        : 'Nomor tampil peserta yang sudah disetujui akan diacak ulang. Nilai yang sudah diinput tidak berubah.'
                }
                confirmLabel={isCbt ? (resetting ? 'Reset sekarang' : 'Buat sekarang') : 'Undi sekarang'}
                tone="primary"
                onConfirm={runAction}
                onClose={() => setAskAction(false)}
            />
        </AppLayout>
    );
}
