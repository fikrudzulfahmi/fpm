import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '../../../Layouts/AppLayout';
import { STATE_LABEL, STATE_STYLE, subjectInitials, subjectTheme } from '../../../lib/olympiadTheme';

const EMPTY = {
    name: '',
    competition_id: '',
    description: '',
    duration_minutes: 60,
    questions_to_serve: 20,
    passing_score: 60,
    max_attempts: 1,
    shuffle_questions: true,
    shuffle_options: true,
    opens_at: '',
    closes_at: '',
    guest_code: '',
    is_active: true,
    sort_order: 0,
};

export default function AdminElearningIndex({ subjects = [], competitions = [], event }) {
    const { flash } = usePage().props;
    const [editing, setEditing] = useState(null);
    const [open, setOpen] = useState(false);
    const form = useForm({ ...EMPTY });

    const startCreate = () => {
        form.setData({ ...EMPTY });
        form.clearErrors();
        setEditing(null);
        setOpen(true);
    };

    const startEdit = (subject) => {
        form.setData({
            name: subject.name,
            competition_id: subject.competition_id ?? '',
            description: subject.description ?? '',
            duration_minutes: subject.duration_minutes,
            questions_to_serve: subject.questions_to_serve,
            passing_score: subject.passing_score,
            max_attempts: subject.max_attempts,
            shuffle_questions: Boolean(subject.shuffle_questions),
            shuffle_options: Boolean(subject.shuffle_options),
            opens_at: subject.opens_at ?? '',
            closes_at: subject.closes_at ?? '',
            guest_code: subject.guest_code ?? '',
            is_active: Boolean(subject.is_active),
            sort_order: subject.sort_order ?? 0,
        });
        form.clearErrors();
        setEditing(subject);
        setOpen(true);
    };

    const submit = (e) => {
        e.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                setOpen(false);
                setEditing(null);
                form.reset();
            },
        };

        if (editing) {
            form.put(`/admin/elearning/${editing.id}`, options);
        } else {
            form.post('/admin/elearning', options);
        }
    };

    const remove = (subject) => {
        if (!window.confirm(`Hapus mapel "${subject.name}"? Bank soal dan hasil ujiannya ikut terhapus.`)) {
            return;
        }

        router.delete(`/admin/elearning/${subject.id}`, { preserveScroll: true });
    };

    return (
        <AppLayout title="CBT Olimpiade">
            <Head title="CBT Olimpiade — Panitia" />

            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="text-xl font-bold text-slate-900">CBT Olimpiade</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Mapel & regulasi ujian untuk {event ? `${event.event_name} ${event.year ?? ''}` : 'event aktif'}.
                        Aturan boleh berbeda tiap edisi.
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Link
                        href="/admin/elearning/hasil"
                        className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
                    >
                        Rekap hasil
                    </Link>
                    <button
                        type="button"
                        onClick={startCreate}
                        className="rounded-lg bg-[#0f3d33] px-4 py-2 text-sm font-semibold text-white hover:bg-[#14532d]"
                    >
                        + Mata pelajaran
                    </button>
                </div>
            </div>

            {flash?.success && (
                <p className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800">
                    {flash.success}
                </p>
            )}
            {flash?.error && (
                <p className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-800">{flash.error}</p>
            )}

            {subjects.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                    <p className="text-sm font-semibold text-slate-700">Belum ada mapel untuk edisi ini</p>
                    <p className="mt-1 text-sm text-slate-500">
                        Tambahkan mapel (IPA, MIPA, Matematika, Aswaja, PAI, ...) lalu isi bank soalnya.
                    </p>
                </div>
            ) : (
                <div className="grid gap-4 lg:grid-cols-2">
                    {subjects.map((subject) => {
                        const theme = subjectTheme(subject.name);

                        return (
                            <div key={subject.id} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
                                <div className={`flex items-start justify-between gap-3 bg-gradient-to-r ${theme.gradient} px-5 py-4 text-white`}>
                                    <div>
                                        <h2 className="text-base font-bold" style={{ color: '#ffffff' }}>
                                            {subjectInitials(subject.name)} · {subject.name}
                                        </h2>
                                        <p className="text-xs text-white/75">
                                            {subject.competition ?? 'Semua cabang'} · {subject.rounds_count ?? 0} babak ·{' '}
                                            {subject.questions_count} soal ·{' '}
                                            {subject.attempts_count} percobaan
                                        </p>
                                    </div>
                                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${STATE_STYLE[subject.state] ?? STATE_STYLE.nonaktif}`}>
                                        {STATE_LABEL[subject.state] ?? subject.state}
                                    </span>
                                </div>

                                <div className="px-5 py-4">
                                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 sm:grid-cols-4">
                                        <p>
                                            <span className="block text-[10px] uppercase tracking-wide text-slate-400">Soal disajikan</span>
                                            <span className="font-semibold text-slate-800">{subject.questions_to_serve}</span>
                                        </p>
                                        <p>
                                            <span className="block text-[10px] uppercase tracking-wide text-slate-400">Durasi</span>
                                            <span className="font-semibold text-slate-800">{subject.duration_minutes} mnt</span>
                                        </p>
                                        <p>
                                            <span className="block text-[10px] uppercase tracking-wide text-slate-400">Nilai lulus</span>
                                            <span className="font-semibold text-slate-800">{subject.passing_score}</span>
                                        </p>
                                        <p>
                                            <span className="block text-[10px] uppercase tracking-wide text-slate-400">Percobaan</span>
                                            <span className="font-semibold text-slate-800">{subject.max_attempts}x</span>
                                        </p>
                                    </div>

                                    {subject.guest_code && (
                                        <p className="mt-3 text-xs text-slate-500">
                                            Kode tamu: <span className="font-mono font-semibold text-slate-700">{subject.guest_code}</span>
                                        </p>
                                    )}

                                    <div className="mt-4 flex flex-wrap gap-2">
                                        <Link
                                            href={`/admin/elearning/${subject.id}/babak`}
                                            className={`rounded-lg ${theme.button} px-3 py-2 text-xs font-semibold text-white`}
                                        >
                                            Kelola babak
                                        </Link>
                                        <Link
                                            href={`/admin/elearning/${subject.id}/soal`}
                                            className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                                        >
                                            Bank soal
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => startEdit(subject)}
                                            className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                                        >
                                            Edit aturan
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => remove(subject)}
                                            className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                                        >
                                            Hapus
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {open && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 px-4 py-8">
                    <form
                        onSubmit={submit}
                        className="mx-auto w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl"
                    >
                        <h2 className="text-lg font-bold text-slate-900">
                            {editing ? `Edit mapel — ${editing.name}` : 'Mata pelajaran baru'}
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Aturan ini berlaku untuk edisi berjalan. Edisi berikutnya bisa punya mapel & aturan lain.
                        </p>

                        <div className="mt-4 grid gap-3 sm:grid-cols-2">
                            <label className="block text-sm sm:col-span-2">
                                <span className="font-semibold text-slate-700">Nama mapel</span>
                                <input
                                    value={form.data.name}
                                    onChange={(e) => form.setData('name', e.target.value)}
                                    placeholder="IPA, MIPA, Matematika, Aswaja, PAI, ..."
                                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    required
                                />
                                {form.errors.name && <span className="text-xs text-rose-600">{form.errors.name}</span>}
                            </label>

                            <label className="block text-sm">
                                <span className="font-semibold text-slate-700">Cabang lomba (opsional)</span>
                                <select
                                    value={form.data.competition_id}
                                    onChange={(e) => form.setData('competition_id', e.target.value)}
                                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                >
                                    <option value="">Semua cabang</option>
                                    {competitions.map((competition) => (
                                        <option key={competition.id} value={competition.id}>
                                            {competition.name}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="block text-sm">
                                <span className="font-semibold text-slate-700">Kode uji coba tamu</span>
                                <input
                                    value={form.data.guest_code}
                                    onChange={(e) => form.setData('guest_code', e.target.value.toUpperCase())}
                                    placeholder="Kosongkan bila tidak dibuka"
                                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                                />
                            </label>

                            <label className="block text-sm">
                                <span className="font-semibold text-slate-700">Jumlah soal disajikan</span>
                                <input
                                    type="number"
                                    min="1"
                                    max="200"
                                    value={form.data.questions_to_serve}
                                    onChange={(e) => form.setData('questions_to_serve', e.target.value)}
                                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                            </label>

                            <label className="block text-sm">
                                <span className="font-semibold text-slate-700">Durasi (menit)</span>
                                <input
                                    type="number"
                                    min="5"
                                    max="300"
                                    value={form.data.duration_minutes}
                                    onChange={(e) => form.setData('duration_minutes', e.target.value)}
                                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                            </label>

                            <label className="block text-sm">
                                <span className="font-semibold text-slate-700">Nilai lulus (0–100)</span>
                                <input
                                    type="number"
                                    min="0"
                                    max="100"
                                    value={form.data.passing_score}
                                    onChange={(e) => form.setData('passing_score', e.target.value)}
                                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                            </label>

                            <label className="block text-sm">
                                <span className="font-semibold text-slate-700">Maksimal percobaan</span>
                                <input
                                    type="number"
                                    min="1"
                                    max="10"
                                    value={form.data.max_attempts}
                                    onChange={(e) => form.setData('max_attempts', e.target.value)}
                                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                            </label>

                            <label className="block text-sm">
                                <span className="font-semibold text-slate-700">Dibuka mulai</span>
                                <input
                                    type="datetime-local"
                                    value={form.data.opens_at}
                                    onChange={(e) => form.setData('opens_at', e.target.value)}
                                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                            </label>

                            <label className="block text-sm">
                                <span className="font-semibold text-slate-700">Ditutup</span>
                                <input
                                    type="datetime-local"
                                    value={form.data.closes_at}
                                    onChange={(e) => form.setData('closes_at', e.target.value)}
                                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                            </label>

                            <label className="block text-sm sm:col-span-2">
                                <span className="font-semibold text-slate-700">Keterangan / regulasi singkat</span>
                                <textarea
                                    value={form.data.description}
                                    onChange={(e) => form.setData('description', e.target.value)}
                                    rows={3}
                                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                            </label>

                            <div className="flex flex-wrap gap-4 text-sm sm:col-span-2">
                                <label className="inline-flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={form.data.shuffle_questions}
                                        onChange={(e) => form.setData('shuffle_questions', e.target.checked)}
                                    />
                                    <span>Acak urutan soal</span>
                                </label>
                                <label className="inline-flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={form.data.shuffle_options}
                                        onChange={(e) => form.setData('shuffle_options', e.target.checked)}
                                    />
                                    <span>Acak urutan opsi</span>
                                </label>
                                <label className="inline-flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={form.data.is_active}
                                        onChange={(e) => form.setData('is_active', e.target.checked)}
                                    />
                                    <span>Mapel aktif</span>
                                </label>
                            </div>
                        </div>

                        <div className="mt-5 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="rounded-lg bg-[#0f3d33] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                            >
                                {form.processing ? 'Menyimpan…' : 'Simpan'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </AppLayout>
    );
}
