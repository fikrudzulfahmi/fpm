import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '../../../Layouts/AppLayout';
import { STATE_LABEL } from '../../../lib/olympiadTheme';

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

/** Status mapel memakai nada badge panel admin (bukan warna per mapel). */
const STATE_BADGE = {
    buka: 'badge--approved',
    belum: 'badge--pending',
    tutup: 'badge--neutral',
    nonaktif: 'badge--rejected',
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

    const setupRounds = () => {
        if (
            !window.confirm(
                'Buat babak Penyisihan + Final untuk semua mapel yang belum punya babak? Mapel yang sudah punya babak tidak diubah.',
            )
        ) {
            return;
        }

        router.post('/admin/elearning/babak-standar', {}, { preserveScroll: true });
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

            <div className="page-head-row">
                <div>
                    <h1 className="page-title">CBT Olimpiade</h1>
                    <p className="page-sub">
                        Mapel &amp; regulasi ujian untuk {event ? `${event.event_name} ${event.year ?? ''}` : 'event aktif'}.
                        Aturan boleh berbeda tiap edisi.
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Link href="/admin/elearning/hasil" className="btn btn--ghost btn--sm">
                        Rekap hasil
                    </Link>
                    <button type="button" onClick={setupRounds} className="btn btn--ghost btn--sm">
                        Siapkan babak standar
                    </button>
                    <button type="button" onClick={startCreate} className="btn btn--dark btn--sm">
                        + Mata pelajaran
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

            {subjects.length === 0 ? (
                <section className="panel panel--pad text-center">
                    <h2 className="panel__title">Belum ada mapel untuk edisi ini</h2>
                    <p className="page-sub">
                        Tambahkan mapel (IPA, MIPA, Matematika, Aswaja, PAI, ...) lalu isi bank soalnya.
                    </p>
                </section>
            ) : (
                <div className="grid gap-4 lg:grid-cols-2">
                    {subjects.map((subject) => (
                        <section key={subject.id} className="panel panel--flush">
                            <div className="panel__head">
                                <div className="min-w-0">
                                    <h2 className="text-base font-bold text-slate-900">{subject.name}</h2>
                                    <p className="page-sub">
                                        {subject.competition ?? 'Semua cabang'} · {subject.rounds_count ?? 0} babak ·{' '}
                                        {subject.questions_count} soal · {subject.attempts_count} percobaan
                                    </p>
                                </div>
                                <span className={`badge badge--status ${STATE_BADGE[subject.state] ?? 'badge--neutral'}`}>
                                    {STATE_LABEL[subject.state] ?? subject.state}
                                </span>
                            </div>

                            <div className="panel--pad">
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                    <div>
                                        <span className="block text-[10.5px] uppercase tracking-[0.1em] text-slate-500">
                                            Soal disajikan
                                        </span>
                                        <span className="text-sm font-bold text-slate-900">{subject.questions_to_serve}</span>
                                    </div>
                                    <div>
                                        <span className="block text-[10.5px] uppercase tracking-[0.1em] text-slate-500">
                                            Durasi
                                        </span>
                                        <span className="text-sm font-bold text-slate-900">{subject.duration_minutes} mnt</span>
                                    </div>
                                    <div>
                                        <span className="block text-[10.5px] uppercase tracking-[0.1em] text-slate-500">
                                            Nilai lulus
                                        </span>
                                        <span className="text-sm font-bold text-slate-900">{subject.passing_score}</span>
                                    </div>
                                    <div>
                                        <span className="block text-[10.5px] uppercase tracking-[0.1em] text-slate-500">
                                            Percobaan
                                        </span>
                                        <span className="text-sm font-bold text-slate-900">{subject.max_attempts}x</span>
                                    </div>
                                </div>

                                {subject.guest_code && (
                                    <p className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                                        Kode tamu <span className="admin-chip font-mono">{subject.guest_code}</span>
                                    </p>
                                )}

                                <div className="mt-4 flex flex-wrap gap-2">
                                    <Link
                                        href={`/admin/elearning/${subject.id}/babak`}
                                        className="btn btn--dark btn--sm"
                                    >
                                        Kelola babak
                                    </Link>
                                    <Link href={`/admin/elearning/${subject.id}/soal`} className="btn btn--ghost btn--sm">
                                        Bank soal
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => startEdit(subject)}
                                        className="btn btn--ghost btn--sm"
                                    >
                                        Edit aturan
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => remove(subject)}
                                        className="btn btn--ghost btn--sm"
                                    >
                                        <span className="text-rose-600">Hapus</span>
                                    </button>
                                </div>
                            </div>
                        </section>
                    ))}
                </div>
            )}

            {open && (
                <div className="modal" role="presentation">
                    <div className="modal__backdrop" aria-hidden="true" />
                    <form onSubmit={submit} className="modal__card modal__card--md">
                        <header className="modal__head">
                            <div className="min-w-0">
                                <h2 className="modal__title">
                                    {editing ? `Edit mapel — ${editing.name}` : 'Mata pelajaran baru'}
                                </h2>
                                <p className="modal__sub">
                                    Aturan ini berlaku untuk edisi berjalan. Edisi berikutnya bisa punya mapel &amp; aturan
                                    lain.
                                </p>
                            </div>
                        </header>

                        <div className="modal__body">
                            <div className="grid gap-3 sm:grid-cols-2">
                                <label className="sm:col-span-2">
                                    Nama mapel
                                    <input
                                        value={form.data.name}
                                        onChange={(e) => form.setData('name', e.target.value)}
                                        placeholder="IPA, MIPA, Matematika, Aswaja, PAI, ..."
                                        required
                                    />
                                    {form.errors.name && (
                                        <span className="mt-1 block text-xs text-rose-600">{form.errors.name}</span>
                                    )}
                                </label>

                                <label>
                                    Cabang lomba (opsional)
                                    <select
                                        value={form.data.competition_id}
                                        onChange={(e) => form.setData('competition_id', e.target.value)}
                                    >
                                        <option value="">Semua cabang</option>
                                        {competitions.map((competition) => (
                                            <option key={competition.id} value={competition.id}>
                                                {competition.name}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label>
                                    Kode uji coba tamu
                                    <input
                                        value={form.data.guest_code}
                                        onChange={(e) => form.setData('guest_code', e.target.value.toUpperCase())}
                                        placeholder="Kosongkan bila tidak dibuka"
                                        className="font-mono"
                                    />
                                </label>

                                <label>
                                    Jumlah soal disajikan
                                    <input
                                        type="number"
                                        min="1"
                                        max="200"
                                        value={form.data.questions_to_serve}
                                        onChange={(e) => form.setData('questions_to_serve', e.target.value)}
                                    />
                                </label>

                                <label>
                                    Durasi (menit)
                                    <input
                                        type="number"
                                        min="5"
                                        max="300"
                                        value={form.data.duration_minutes}
                                        onChange={(e) => form.setData('duration_minutes', e.target.value)}
                                    />
                                </label>

                                <label>
                                    Nilai lulus (0–100)
                                    <input
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={form.data.passing_score}
                                        onChange={(e) => form.setData('passing_score', e.target.value)}
                                    />
                                </label>

                                <label>
                                    Maksimal percobaan
                                    <input
                                        type="number"
                                        min="1"
                                        max="10"
                                        value={form.data.max_attempts}
                                        onChange={(e) => form.setData('max_attempts', e.target.value)}
                                    />
                                </label>

                                <label>
                                    Dibuka mulai
                                    <input
                                        type="datetime-local"
                                        value={form.data.opens_at}
                                        onChange={(e) => form.setData('opens_at', e.target.value)}
                                    />
                                </label>

                                <label>
                                    Ditutup
                                    <input
                                        type="datetime-local"
                                        value={form.data.closes_at}
                                        onChange={(e) => form.setData('closes_at', e.target.value)}
                                    />
                                </label>

                                <label className="sm:col-span-2">
                                    Keterangan / regulasi singkat
                                    <textarea
                                        value={form.data.description}
                                        onChange={(e) => form.setData('description', e.target.value)}
                                        rows={3}
                                    />
                                </label>

                                <label className="sm:col-span-2">
                                    <input
                                        type="checkbox" className="accent-[#064b3d]"
                                        checked={form.data.shuffle_questions}
                                        onChange={(e) => form.setData('shuffle_questions', e.target.checked)}
                                        style={{ width: 16, height: 16, verticalAlign: '-2px' }}
                                    />
                                    <span className="ml-2">Acak urutan soal</span>
                                </label>
                                <label className="sm:col-span-2">
                                    <input
                                        type="checkbox" className="accent-[#064b3d]"
                                        checked={form.data.shuffle_options}
                                        onChange={(e) => form.setData('shuffle_options', e.target.checked)}
                                        style={{ width: 16, height: 16, verticalAlign: '-2px' }}
                                    />
                                    <span className="ml-2">Acak urutan opsi</span>
                                </label>
                                <label className="sm:col-span-2">
                                    <input
                                        type="checkbox" className="accent-[#064b3d]"
                                        checked={form.data.is_active}
                                        onChange={(e) => form.setData('is_active', e.target.checked)}
                                        style={{ width: 16, height: 16, verticalAlign: '-2px' }}
                                    />
                                    <span className="ml-2">Mapel aktif</span>
                                </label>
                            </div>
                        </div>

                        <footer className="modal__foot">
                            <button type="button" onClick={() => setOpen(false)} className="btn btn--ghost btn--sm">
                                Batal
                            </button>
                            <button type="submit" disabled={form.processing} className="btn btn--dark btn--sm">
                                {form.processing ? 'Menyimpan…' : 'Simpan'}
                            </button>
                        </footer>
                    </form>
                </div>
            )}
        </AppLayout>
    );
}
