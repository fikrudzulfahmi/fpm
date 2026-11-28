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

            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">CBT Olimpiade</p>
                    <h1 className="text-lg font-bold text-slate-900">Babak · {subject.name}</h1>
                    <p className="text-xs text-slate-500">
                        Atur urutan babak (penyisihan lalu final), jumlah soal, waktu, dan peserta yang lolos. Default
                        mengikuti juknis: penyisihan 100 soal/120 menit, final 20 nilai tertinggi.
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Link
                        href={`/admin/elearning/${subject.id}/soal`}
                        className="rounded-lg bg-white px-3 py-2 text-xs font-semibold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
                    >
                        Bank soal
                    </Link>
                    <button
                        type="button"
                        onClick={startCreate}
                        className="rounded-lg bg-emerald-900 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-950"
                    >
                        + Tambah babak
                    </button>
                </div>
            </div>

            {flash?.success && (
                <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 ring-1 ring-emerald-200">
                    {flash.success}
                </p>
            )}
            {flash?.error && (
                <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800 ring-1 ring-rose-200">
                    {flash.error}
                </p>
            )}

            <div className="mt-4 space-y-3">
                {rounds.length === 0 && (
                    <p className="rounded-2xl bg-white px-4 py-6 text-sm text-slate-500 shadow-sm ring-1 ring-slate-200">
                        Belum ada babak. Buat "Penyisihan" dulu, lalu "Final" dengan batas 20 peserta lolos.
                    </p>
                )}

                {rounds.map((round) => (
                    <section key={round.id} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
                        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-4 py-3">
                            <div>
                                <p className="text-sm font-bold text-slate-900">
                                    {round.sort_order}. {round.name}
                                    {!round.is_active && (
                                        <span className="ml-2 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                                            nonaktif
                                        </span>
                                    )}
                                </p>
                                <p className="mt-0.5 text-[11px] text-slate-500">
                                    {round.questions_to_serve} soal · {round.duration_minutes} menit
                                    {round.qualifiers_limit ? ` · ${round.qualifiers_limit} lolos` : ' · semua peserta'}
                                </p>
                                <p className="text-[11px] text-slate-400">
                                    Bank soal {round.question_count} · percobaan {round.attempts_count} · selesai{' '}
                                    {round.finished_count} · peserta cabang {participants_count}
                                </p>
                                <p className="text-[11px] text-slate-400">
                                    Buka {fmt(round.opens_at)} · tutup {fmt(round.closes_at)}
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => startEdit(round)}
                                    className="rounded-md bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
                                >
                                    Ubah
                                </button>
                                <button
                                    type="button"
                                    onClick={() => togglePublish(round)}
                                    className={`rounded-md px-2.5 py-1.5 text-[11px] font-bold ${
                                        round.results_published_at
                                            ? 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                                            : 'bg-emerald-900 text-white hover:bg-emerald-950'
                                    }`}
                                >
                                    {round.results_published_at ? 'Batalkan pengumuman' : 'Umumkan hasil'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => removeRound(round)}
                                    className="rounded-md bg-rose-50 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100"
                                >
                                    Hapus
                                </button>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 text-[11px]">
                            <p className={round.results_published_at ? 'font-semibold text-emerald-700' : 'text-slate-500'}>
                                {round.results_published_at
                                    ? `Hasil diumumkan ${fmt(round.results_published_at)} — peringkat tampil ke peserta.`
                                    : 'Hasil belum diumumkan. Peserta belum melihat peringkat dan belum bisa masuk babak berikutnya.'}
                            </p>
                            <button
                                type="button"
                                onClick={() => setOpenBoard(openBoard === round.id ? null : round.id)}
                                className="font-semibold text-emerald-800 hover:text-emerald-950"
                            >
                                {openBoard === round.id ? 'Sembunyikan peringkat' : 'Lihat peringkat'}
                            </button>
                        </div>

                        {openBoard === round.id && (
                            <div className="border-t border-slate-100 px-4 py-3">
                                {round.board.length === 0 ? (
                                    <p className="text-xs text-slate-500">Belum ada peserta yang menyelesaikan babak ini.</p>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-xs">
                                            <thead>
                                                <tr className="text-[10px] uppercase tracking-wide text-slate-400">
                                                    <th className="py-1.5 pr-2">#</th>
                                                    <th className="py-1.5 pr-2">Peserta</th>
                                                    <th className="py-1.5 pr-2">Sekolah</th>
                                                    <th className="py-1.5 pr-2 text-right">Nilai</th>
                                                    <th className="py-1.5 pr-2 text-right">Benar</th>
                                                    <th className="py-1.5">Selesai</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                {round.board.map((row) => {
                                                    const qualified =
                                                        !round.qualifiers_limit || row.rank <= round.qualifiers_limit;

                                                    return (
                                                        <tr key={row.participant_id} className={qualified ? '' : 'text-slate-400'}>
                                                            <td className="py-1.5 pr-2 font-bold">{row.rank}</td>
                                                            <td className="py-1.5 pr-2">{row.name}</td>
                                                            <td className="py-1.5 pr-2">{row.school ?? '—'}</td>
                                                            <td className="py-1.5 pr-2 text-right font-semibold">{row.score}</td>
                                                            <td className="py-1.5 pr-2 text-right">
                                                                {row.correct_count}/{row.total_questions}
                                                            </td>
                                                            <td className="py-1.5">{fmt(row.finished_at)}</td>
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
                <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/60 px-4 py-8">
                    <form onSubmit={submit} className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl">
                        <h2 className="text-base font-bold text-slate-900">
                            {form.id ? 'Ubah babak' : 'Tambah babak'}
                        </h2>

                        <div className="mt-4 grid gap-3 sm:grid-cols-2">
                            <label className="text-xs font-semibold text-slate-700 sm:col-span-2">
                                Nama babak
                                <input
                                    type="text"
                                    value={form.name}
                                    onChange={(event) => setForm({ ...form, name: event.target.value })}
                                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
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
                                <label key={key} className="text-xs font-semibold text-slate-700">
                                    {label}
                                    <input
                                        type="number"
                                        min={key === 'qualifiers_limit' ? 1 : 1}
                                        value={form[key]}
                                        onChange={(event) => setForm({ ...form, [key]: event.target.value })}
                                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                        required={key !== 'qualifiers_limit'}
                                    />
                                </label>
                            ))}

                            <label className="text-xs font-semibold text-slate-700">
                                Dibuka
                                <input
                                    type="datetime-local"
                                    value={form.opens_at}
                                    onChange={(event) => setForm({ ...form, opens_at: event.target.value })}
                                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                            </label>
                            <label className="text-xs font-semibold text-slate-700">
                                Ditutup
                                <input
                                    type="datetime-local"
                                    value={form.closes_at}
                                    onChange={(event) => setForm({ ...form, closes_at: event.target.value })}
                                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                            </label>

                            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 sm:col-span-2">
                                <input
                                    type="checkbox"
                                    checked={Boolean(form.is_active)}
                                    onChange={(event) => setForm({ ...form, is_active: event.target.checked })}
                                    className="h-4 w-4 rounded border-slate-300"
                                />
                                Babak aktif (tampil di portal peserta)
                            </label>
                        </div>

                        <div className="mt-5 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setForm(null)}
                                className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-600"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                className="rounded-lg bg-emerald-900 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-950"
                            >
                                Simpan
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </AppLayout>
    );
}
