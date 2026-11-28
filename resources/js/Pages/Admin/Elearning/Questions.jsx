import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '../../../Layouts/AppLayout';
import { subjectInitials, subjectTheme } from '../../../lib/olympiadTheme';

const EMPTY = {
    round_id: '',
    question_text: '',
    options: { A: '', B: '', C: '', D: '', E: '' },
    answer_key: 'A',
    explanation: '',
    is_active: true,
};

export default function AdminElearningQuestions({ subject, questions = [], rounds = [] }) {
    const roundName = (id) => rounds.find((round) => round.id === id)?.name ?? null;
    const { flash } = usePage().props;
    const theme = subjectTheme(subject.name);
    const [editing, setEditing] = useState(null);
    const [open, setOpen] = useState(false);
    const [importOpen, setImportOpen] = useState(false);
    const form = useForm({ ...EMPTY, options: { ...EMPTY.options } });
    const importer = useForm({ text: '', round_id: '' });

    const startCreate = () => {
        form.setData({ ...EMPTY, options: { ...EMPTY.options } });
        form.clearErrors();
        setEditing(null);
        setOpen(true);
    };

    const startEdit = (question) => {
        form.setData({
            round_id: question.round_id ?? '',
            question_text: question.question_text,
            options: { A: '', B: '', C: '', D: '', E: '', ...question.options },
            answer_key: question.answer_key,
            explanation: question.explanation ?? '',
            is_active: Boolean(question.is_active),
        });
        form.clearErrors();
        setEditing(question);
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
            form.put(`/admin/elearning/soal/${editing.id}`, options);
        } else {
            form.post(`/admin/elearning/${subject.id}/soal`, options);
        }
    };

    const remove = (question) => {
        if (!window.confirm('Hapus soal ini dari bank soal?')) {
            return;
        }

        router.delete(`/admin/elearning/soal/${question.id}`, { preserveScroll: true });
    };

    const submitImport = (e) => {
        e.preventDefault();
        importer.post(`/admin/elearning/${subject.id}/soal/impor`, {
            preserveScroll: true,
            onSuccess: () => {
                setImportOpen(false);
                importer.reset();
            },
        });
    };

    return (
        <AppLayout title="Bank Soal">
            <Head title={`Bank Soal — ${subject.name}`} />

            <div className="mb-4">
                <Link href="/admin/elearning" className="text-sm font-medium text-slate-500 hover:text-slate-800">
                    ← CBT Olimpiade
                </Link>
            </div>

            <div className={`mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r ${theme.gradient} px-6 py-5 text-white shadow-sm`}>
                <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/70">Bank soal</p>
                    <h1 className="text-xl font-bold" style={{ color: '#ffffff' }}>
                        {subjectInitials(subject.name)} · {subject.name}
                    </h1>
                    <p className="text-sm text-white/75">
                        {questions.length} soal · menyajikan {subject.questions_to_serve} soal · {subject.duration_minutes} menit
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => setImportOpen(true)}
                        className="rounded-lg bg-white/15 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/30 hover:bg-white/25"
                    >
                        Impor massal
                    </button>
                    <button
                        type="button"
                        onClick={startCreate}
                        className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-white/90"
                    >
                        + Soal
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

            {questions.length < subject.questions_to_serve && (
                <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-800">
                    Bank soal baru {questions.length} butir, sedangkan ujian menyajikan {subject.questions_to_serve} soal.
                    Tambah minimal {subject.questions_to_serve - questions.length} soal lagi agar tidak error saat ujian dimulai.
                </p>
            )}

            <div className="space-y-3">
                {questions.map((question, index) => (
                    <div key={question.id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                        <div className="flex items-start justify-between gap-3">
                            <p className="text-sm font-semibold text-slate-800">
                                {index + 1}. <span className="font-normal whitespace-pre-line">{question.question_text}</span>
                            </p>
                            <div className="flex flex-none items-center gap-1.5">
                                {roundName(question.round_id) && (
                                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                                        {roundName(question.round_id)}
                                    </span>
                                )}
                                <span
                                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                        question.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                                    }`}
                                >
                                    {question.is_active ? 'Aktif' : 'Nonaktif'}
                                </span>
                            </div>
                        </div>

                        <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
                            {Object.entries(question.options).map(([key, text]) => (
                                <li
                                    key={key}
                                    className={`rounded-md px-2 py-1 ${
                                        key === question.answer_key ? 'bg-emerald-50 font-semibold text-emerald-800' : 'text-slate-600'
                                    }`}
                                >
                                    {key}. {text}
                                    {key === question.answer_key && ' ✓'}
                                </li>
                            ))}
                        </ul>

                        {question.explanation && (
                            <p className="mt-2 rounded-md bg-slate-50 px-3 py-2 text-xs text-slate-600">
                                Pembahasan: {question.explanation}
                            </p>
                        )}

                        <div className="mt-3 flex gap-2">
                            <button
                                type="button"
                                onClick={() => startEdit(question)}
                                className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                            >
                                Edit
                            </button>
                            <button
                                type="button"
                                onClick={() => remove(question)}
                                className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                            >
                                Hapus
                            </button>
                        </div>
                    </div>
                ))}

                {questions.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                        <p className="text-sm font-semibold text-slate-700">Bank soal masih kosong</p>
                        <p className="mt-1 text-sm text-slate-500">Tambahkan soal satu per satu atau impor massal dari teks.</p>
                    </div>
                )}
            </div>

            {open && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 px-4 py-8">
                    <form onSubmit={submit} className="mx-auto w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
                        <h2 className="text-lg font-bold text-slate-900">{editing ? 'Edit soal' : 'Soal baru'}</h2>

                        <div className="mt-4 space-y-3">
                            <label className="block text-sm">
                                <span className="font-semibold text-slate-700">Babak</span>
                                <select
                                    value={form.data.round_id}
                                    onChange={(e) => form.setData('round_id', e.target.value)}
                                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                >
                                    <option value="">Tanpa babak (bank soal umum)</option>
                                    {rounds.map((round) => (
                                        <option key={round.id} value={round.id}>
                                            {round.sort_order}. {round.name}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="block text-sm">
                                <span className="font-semibold text-slate-700">Pertanyaan</span>
                                <textarea
                                    value={form.data.question_text}
                                    onChange={(e) => form.setData('question_text', e.target.value)}
                                    rows={3}
                                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    required
                                />
                                {form.errors.question_text && (
                                    <span className="text-xs text-rose-600">{form.errors.question_text}</span>
                                )}
                            </label>

                            {['A', 'B', 'C', 'D', 'E'].map((key) => (
                                <label key={key} className="flex items-start gap-3 text-sm">
                                    <span className="mt-2 w-5 flex-none font-bold text-slate-500">{key}</span>
                                    <input
                                        value={form.data.options[key] ?? ''}
                                        onChange={(e) => form.setData('options', { ...form.data.options, [key]: e.target.value })}
                                        placeholder={key === 'E' ? 'Opsional' : `Opsi ${key}`}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                        required={key !== 'E'}
                                    />
                                </label>
                            ))}

                            <div className="grid gap-3 sm:grid-cols-2">
                                <label className="block text-sm">
                                    <span className="font-semibold text-slate-700">Kunci jawaban</span>
                                    <select
                                        value={form.data.answer_key}
                                        onChange={(e) => form.setData('answer_key', e.target.value)}
                                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    >
                                        {['A', 'B', 'C', 'D', 'E'].map((key) => (
                                            <option key={key} value={key}>
                                                {key}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label className="flex items-end gap-2 pb-2 text-sm">
                                    <input
                                        type="checkbox"
                                        checked={form.data.is_active}
                                        onChange={(e) => form.setData('is_active', e.target.checked)}
                                    />
                                    <span>Soal aktif</span>
                                </label>
                            </div>

                            <label className="block text-sm">
                                <span className="font-semibold text-slate-700">Pembahasan (opsional)</span>
                                <textarea
                                    value={form.data.explanation}
                                    onChange={(e) => form.setData('explanation', e.target.value)}
                                    rows={2}
                                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                            </label>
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
                                {form.processing ? 'Menyimpan…' : 'Simpan soal'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {importOpen && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 px-4 py-8">
                    <form onSubmit={submitImport} className="mx-auto w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
                        <h2 className="text-lg font-bold text-slate-900">Impor massal soal</h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Pisahkan tiap soal dengan satu baris kosong. Format: pertanyaan, opsi A–D (opsional E), lalu
                            <span className="font-mono"> Kunci: C</span> dan baris pembahasan bila ada.
                        </p>
                        <label className="mt-3 block text-sm">
                            <span className="font-semibold text-slate-700">Masukkan ke babak</span>
                            <select
                                value={importer.data.round_id}
                                onChange={(e) => importer.setData('round_id', e.target.value)}
                                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            >
                                <option value="">Tanpa babak (bank soal umum)</option>
                                {rounds.map((round) => (
                                    <option key={round.id} value={round.id}>
                                        {round.sort_order}. {round.name}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <textarea
                            value={importer.data.text}
                            onChange={(e) => importer.setData('text', e.target.value)}
                            rows={14}
                            placeholder={'Siapa penemu lampu pijar?\nA. Thomas Edison\nB. Albert Einstein\nC. Isaac Newton\nD. Nikola Tesla\nKunci: A\nPembahasan: Thomas Edison mematenkan lampu pijar komersial pertama.'}
                            className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                            required
                        />
                        {importer.errors.text && <p className="text-xs text-rose-600">{importer.errors.text}</p>}

                        <div className="mt-4 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setImportOpen(false)}
                                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={importer.processing}
                                className="rounded-lg bg-[#0f3d33] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                            >
                                {importer.processing ? 'Mengimpor…' : 'Impor soal'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </AppLayout>
    );
}
