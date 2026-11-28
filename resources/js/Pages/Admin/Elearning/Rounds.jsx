import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '../../../Layouts/AppLayout';

const emptyForm = {
    name: '',
    sort_order: 1,
    questions_to_serve: 100,
    duration_minutes: 120,
    qualifiers_limit: '',
    opens_at: '',
    closes_at: '',
    is_active: true,
};

function fmt(value) {
    if (!value) {
        return '—';
    }

    return new Date(value).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export default function AdminElearningRounds({ subject, rounds = [], participants_count = 0 }) {
    const { flash } = usePage().props;
    const [form, setForm] = useState(null);
    const [openBoard, setOpenBoard] = useState(null);

    const startCreate = () => {
        setForm({
            ...emptyForm,
            sort_order: rounds.length + 1,
            qualifiers_limit: rounds.length === 0 ? 20 : '',
        });
    };

    const startEdit = (round) => {
        setForm({
            id: round.id,
            name: round.name,
            sort_order: round.sort_order,
            questions_to_serve: round.questions_to_serve,
            duration_minutes: round.duration_minutes,
            qualifiers_limit: round.qualifiers_limit ?? '',
            opens_at: round.opens_at ?? '',
            closes_at: round.closes_at ?? '',
            is_active: round.is_active,
        });
    };

    const submit = (event) => {
        event.preventDefault();

        const payload = {
            ...form,
            qualifiers_limit: form.qualifiers_limit === '' ? null : Number(form.qualifiers_limit),
            opens_at: form.opens_at || null,
            closes_at: form.closes_at || null,
        };

        if (form.id) {
            router.put(`/admin/elearning/babak/${form.id}`, payload, { onSuccess: () => setForm(null) });
        } else {
            router.post(`/admin/elearning/${subject.id}/babak`, payload, { onSuccess: () => setForm(null) });
        }
    };

    const togglePublish = (round) => {
        router.post(`/admin/elearning/babak/${round.id}/publikasi`, { publish: !round.results_published_at });
    };

    const removeRound = (round) => {
        if (!window.confirm(`Hapus babak "${round.name}"? Percobaan ujian pada babak ini ikut terhapus, soal tetap tersimpan.`)) {
            return;
        }

        router.delete(`/admin/elearning/babak/${round.id}`);
    };

    return (
        <AppLayout title="Babak Olimpiade">
            <Head title={`Babak · ${subject.name}`} />

            <div className="page-head-row">
                <div>
                    <Link href="/admin/elearning" className="text-sm font-medium text-slate-500 hover:text-slate-800">
                        ← CBT Olimpiade
                    </Link>
                    <h1 className="page-title mt-1">Babak · {subject.name}</h1>
                    <p className="page-sub">
                        Atur urutan babak (penyisihan lalu final), jumlah soal, waktu, dan peserta yang lolos. Default
                        mengikuti juknis: penyisihan 100 soal/120 menit, final 20 nilai tertinggi.
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Link href={`/admin/elearning/${subject.id}/soal`} className="btn btn--ghost btn--sm">
                        Bank soal
                    </Link>
                    <button type="button" onClick={startCreate} className="btn btn--dark btn--sm">
                        + Tambah babak
                    </button>
                </div>
            </div>

            {flash?.success && (
                <div className="flash flash--ok">
                    <p>{flash.success}</p>
                </div>
            )}
            {flash?.error && (
                <div className="flash flash--err">
                    <p>{flash.error}</p>
                </div>
            )}

            <div className="grid gap-3">
                {rounds.length === 0 && (
                    <section className="panel panel--pad">
                        <h2 className="panel__title">Belum ada babak</h2>
                        <p className="page-sub">
                            Buat "Penyisihan" dulu, lalu "Final" dengan batas 20 peserta lolos.
                        </p>
                    </section>
                )}

                {rounds.map((round) => (
                    <section key={round.id} className="panel panel--flush">
                        <div className="panel__head">
                            <div className="min-w-0">
                                <h2 className="text-base font-bold text-slate-900">
                                    {round.sort_order}. {round.name}
                                    {!round.is_active && (
                                        <span className="badge badge--status badge--neutral ml-2">nonaktif</span>
                                    )}
                                    {round.results_published_at && (
                                        <span className="badge badge--status badge--approved ml-2">hasil diumumkan</span>
                                    )}
                                </h2>
                                <p className="page-sub">
                                    {round.questions_to_serve} soal · {round.duration_minutes} menit
                                    {round.qualifiers_limit ? ` · ${round.qualifiers_limit} lolos` : ' · semua peserta'}
                                </p>
                                <p className="text-xs text-slate-500">
                                    Bank soal {round.question_count} · percobaan {round.attempts_count} · selesai{' '}
                                    {round.finished_count} · peserta cabang {participants_count}
                                </p>
                                <p className="text-xs text-slate-500">Buka {fmt(round.opens_at)} · tutup {fmt(round.closes_at)}</p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <button type="button" onClick={() => startEdit(round)} className="btn btn--ghost btn--sm">
                                    Ubah
                                </button>
                                <button
                                    type="button"
                                    onClick={() => togglePublish(round)}
                                    className={`btn btn--sm ${round.results_published_at ? 'btn--ghost' : 'btn--dark'}`}
                                >
                                    {round.results_published_at ? 'Batalkan pengumuman' : 'Umumkan hasil'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => removeRound(round)}
                                    className="btn btn--ghost btn--sm"
                                >
                                    <span className="text-rose-600">Hapus</span>
                                </button>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-2.5">
                            <p className="text-xs text-slate-500">
                                {round.results_published_at
                                    ? `Hasil diumumkan ${fmt(round.results_published_at)} — peringkat tampil ke peserta.`
                                    : 'Hasil belum diumumkan. Peserta belum melihat peringkat dan belum bisa masuk babak berikutnya.'}
                            </p>
                            <button
                                type="button"
                                onClick={() => setOpenBoard(openBoard === round.id ? null : round.id)}
                                className="text-xs font-bold text-slate-800 hover:text-slate-950 hover:underline"
                            >
                                {openBoard === round.id ? 'Sembunyikan peringkat' : 'Lihat peringkat'}
                            </button>
                        </div>

                        {openBoard === round.id && (
                            <div>
                                {round.board.length === 0 ? (
                                    <p className="px-5 py-3 text-xs text-slate-500">
                                        Belum ada peserta yang menyelesaikan babak ini.
                                    </p>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="data-table">
                                            <thead>
                                                <tr>
                                                    <th scope="col">#</th>
                                                    <th scope="col">Peserta</th>
                                                    <th scope="col">Sekolah</th>
                                                    <th scope="col" style={{ textAlign: 'right' }}>
                                                        Nilai
                                                    </th>
                                                    <th scope="col" style={{ textAlign: 'right' }}>
                                                        Benar
                                                    </th>
                                                    <th scope="col">Selesai</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {round.board.map((row) => {
                                                    const qualified =
                                                        !round.qualifiers_limit || row.rank <= round.qualifiers_limit;

                                                    return (
                                                        <tr key={row.participant_id} className={qualified ? '' : 'opacity-60'}>
                                                            <td className="font-bold">{row.rank}</td>
                                                            <td>{row.name}</td>
                                                            <td>{row.school ?? '—'}</td>
                                                            <td style={{ textAlign: 'right' }} className="font-semibold">
                                                                {row.score}
                                                            </td>
                                                            <td style={{ textAlign: 'right' }}>
                                                                {row.correct_count}/{row.total_questions}
                                                            </td>
                                                            <td>{fmt(row.finished_at)}</td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        )}
                    </section>
                ))}
            </div>

            {form && (
                <div className="modal" role="presentation">
                    <div className="modal__backdrop" aria-hidden="true" />
                    <form onSubmit={submit} className="modal__card modal__card--md">
                        <header className="modal__head">
                            <div className="min-w-0">
                                <h2 className="modal__title">{form.id ? 'Ubah babak' : 'Tambah babak'}</h2>
                                <p className="modal__sub">Urutan menentukan tampil babak di portal peserta.</p>
                            </div>
                        </header>

                        <div className="modal__body">
                            <div className="grid gap-3 sm:grid-cols-2">
                                <label className="sm:col-span-2">
                                    Nama babak
                                    <input
                                        type="text"
                                        value={form.name}
                                        onChange={(event) => setForm({ ...form, name: event.target.value })}
                                        placeholder="Penyisihan / Final"
                                        required
                                    />
                                </label>

                                {[
                                    ['sort_order', 'Urutan'],
                                    ['questions_to_serve', 'Jumlah soal'],
                                    ['duration_minutes', 'Durasi (menit)'],
                                    ['qualifiers_limit', 'Peserta lolos (kosongkan = semua)'],
                                ].map(([key, label]) => (
                                    <label key={key}>
                                        {label}
                                        <input
                                            type="number"
                                            min={key === 'qualifiers_limit' ? 1 : 1}
                                            value={form[key]}
                                            onChange={(event) => setForm({ ...form, [key]: event.target.value })}
                                            required={key !== 'qualifiers_limit'}
                                        />
                                    </label>
                                ))}

                                <label>
                                    Dibuka
                                    <input
                                        type="datetime-local"
                                        value={form.opens_at}
                                        onChange={(event) => setForm({ ...form, opens_at: event.target.value })}
                                    />
                                </label>
                                <label>
                                    Ditutup
                                    <input
                                        type="datetime-local"
                                        value={form.closes_at}
                                        onChange={(event) => setForm({ ...form, closes_at: event.target.value })}
                                    />
                                </label>

                                <label className="sm:col-span-2">
                                    <input
                                        type="checkbox" className="accent-[#064b3d]"
                                        checked={Boolean(form.is_active)}
                                        onChange={(event) => setForm({ ...form, is_active: event.target.checked })}
                                        style={{ width: 16, height: 16, verticalAlign: '-2px' }}
                                    />
                                    <span className="ml-2">Babak aktif (tampil di portal peserta)</span>
                                </label>
                            </div>
                        </div>

                        <footer className="modal__foot">
                            <button type="button" onClick={() => setForm(null)} className="btn btn--ghost btn--sm">
                                Batal
                            </button>
                            <button type="submit" className="btn btn--dark btn--sm">
                                Simpan
                            </button>
                        </footer>
                    </form>
                </div>
            )}
        </AppLayout>
    );
}
