import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '../../../Layouts/AppLayout';

const EMPTY = {
    round_id: '',
    question_text: '',
    image: null,
    remove_image: false,
    options: { A: '', B: '', C: '', D: '', E: '' },
    answer_key: 'A',
    explanation: '',
    is_active: true,
};

export default function AdminElearningQuestions({ subject, questions = [], rounds = [] }) {
    const roundName = (id) => rounds.find((round) => round.id === id)?.name ?? null;
    const { flash } = usePage().props;
    const [editing, setEditing] = useState(null);
    const [open, setOpen] = useState(false);
    const [importOpen, setImportOpen] = useState(false);
    const form = useForm({ ...EMPTY, options: { ...EMPTY.options } });
    const importer = useForm({ text: '', round_id: '' });
    const fileImporter = useForm({ file: null, round_id: '' });
    const [fileOpen, setFileOpen] = useState(false);
    const [selected, setSelected] = useState([]);
    const [bulkRound, setBulkRound] = useState('');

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
            image: null,
            remove_image: false,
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
            // Gambar dikirim sebagai berkas, jadi form harus multipart.
            forceFormData: true,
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

    const submitFileImport = (e) => {
        e.preventDefault();
        fileImporter.post(`/admin/elearning/${subject.id}/soal/impor-berkas`, {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                setFileOpen(false);
                fileImporter.reset();
            },
        });
    };

    const toggleOne = (id) => setSelected((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
    const allSelected = questions.length > 0 && selected.length === questions.length;
    const toggleAll = () => setSelected(allSelected ? [] : questions.map((question) => question.id));
    const applyBulkRound = () => {
        router.post(
            '/admin/elearning/soal/babak',
            { question_ids: selected, round_id: bulkRound || null },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setSelected([]);
                    setBulkRound('');
                },
            },
        );
    };

    return (
        <AppLayout title="Bank Soal">
            <Head title={`Bank Soal — ${subject.name}`} />

            <div className="page-head-row">
                <div>
                    <Link href="/admin/elearning" className="text-sm font-medium text-slate-500 hover:text-slate-800">
                        ← CBT Olimpiade
                    </Link>
                    <h1 className="page-title mt-1">Bank soal · {subject.name}</h1>
                    <p className="page-sub">
                        {questions.length} soal · menyajikan {subject.questions_to_serve} soal · {subject.duration_minutes}{' '}
                        menit
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <a href="/admin/elearning/soal/template" className="btn btn--ghost btn--sm">
                        Template CSV
                    </a>
                    <button type="button" onClick={() => setFileOpen(true)} className="btn btn--ghost btn--sm">
                        Impor berkas
                    </button>
                    <a href={`/admin/elearning/${subject.id}/soal/ekspor`} className="btn btn--ghost btn--sm">
                        Ekspor
                    </a>
                    <button type="button" onClick={() => setImportOpen(true)} className="btn btn--ghost btn--sm">
                        Impor teks
                    </button>
                    <button type="button" onClick={startCreate} className="btn btn--dark btn--sm">
                        + Soal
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

            {questions.length < subject.questions_to_serve && (
                <div className="mb-4 rounded-xl border border-[#e3d08a] bg-[#fdf6d3] px-4 py-2.5 text-sm text-[#6b5714]">
                    Bank soal baru {questions.length} butir, sedangkan ujian menyajikan {subject.questions_to_serve} soal.
                    Tambah minimal {subject.questions_to_serve - questions.length} soal lagi agar tidak error saat ujian
                    dimulai.
                </div>
            )}

            {selected.length > 0 && (
                <div className="panel panel--pad mb-3 flex flex-wrap items-center gap-3">
                    <span className="text-sm font-semibold text-slate-700">{selected.length} soal dipilih</span>
                    <select value={bulkRound} onChange={(e) => setBulkRound(e.target.value)} style={{ maxWidth: 240 }}>
                        <option value="">Tanpa babak (bank soal umum)</option>
                        {rounds.map((round) => (
                            <option key={round.id} value={round.id}>
                                {round.name}
                            </option>
                        ))}
                    </select>
                    <button type="button" onClick={applyBulkRound} className="btn btn--dark btn--sm">
                        Pindahkan ke babak
                    </button>
                    <button type="button" onClick={() => setSelected([])} className="btn btn--ghost btn--sm">
                        Batal
                    </button>
                </div>
            )}

            <section className="panel panel--flush">
                <div className="panel__head">
                    <div>
                        <h2 className="panel__title">Daftar soal</h2>
                        <p className="page-sub">Kunci jawaban ditandai emas. Soal bisa diimpor massal dari teks.</p>
                    </div>
                    <span className="admin-chip">{questions.length} butir</span>
                </div>

                <div className="overflow-x-auto">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th scope="col" style={{ width: 40 }}>
                                    <input
                                        type="checkbox"
                                        aria-label="Pilih semua soal"
                                        checked={allSelected}
                                        onChange={toggleAll}
                                        style={{ width: 16, height: 16, verticalAlign: '-3px' }}
                                    />
                                </th>
                                <th scope="col" style={{ width: 56 }}>
                                    #
                                </th>
                                <th scope="col">Soal</th>
                                <th scope="col">Babak</th>
                                <th scope="col">Status</th>
                                <th scope="col" style={{ textAlign: 'right' }}>
                                    Aksi
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {questions.map((question, index) => (
                                <tr key={question.id}>
                                    <td>
                                        <input
                                            type="checkbox"
                                            aria-label={`Pilih soal ${index + 1}`}
                                            checked={selected.includes(question.id)}
                                            onChange={() => toggleOne(question.id)}
                                            style={{ width: 16, height: 16, verticalAlign: '-3px' }}
                                        />
                                    </td>
                                    <td className="font-bold">{index + 1}</td>
                                    <td>
                                        <p className="whitespace-pre-line font-medium text-slate-800">
                                            {question.question_text}
                                        </p>
                                        <ul className="mt-2 grid gap-1 text-xs sm:grid-cols-2">
                                            {Object.entries(question.options)
                                                .filter(([, text]) => String(text ?? '').trim() !== '')
                                                .map(([key, text]) => (
                                                    <li
                                                        key={key}
                                                        className={
                                                            key === question.answer_key
                                                                ? 'rounded-md bg-[#fdf6d3] px-2 py-1 font-semibold text-[#064b3d]'
                                                                : 'px-2 py-1 text-slate-600'
                                                        }
                                                    >
                                                        {key}. {text}
                                                        {key === question.answer_key && ' ✓'}
                                                    </li>
                                                ))}
                                        </ul>
                                        {question.explanation && (
                                            <p className="mt-2 rounded-md bg-slate-50 px-2 py-1 text-xs text-slate-500">
                                                Pembahasan: {question.explanation}
                                            </p>
                                        )}
                                    </td>
                                    <td>
                                        {roundName(question.round_id) ? (
                                            <span className="badge badge--status badge--neutral">
                                                {roundName(question.round_id)}
                                            </span>
                                        ) : (
                                            <span className="text-xs text-slate-400">Tanpa babak</span>
                                        )}
                                    </td>
                                    <td>
                                        <span
                                            className={`badge badge--status ${
                                                question.is_active ? 'badge--approved' : 'badge--neutral'
                                            }`}
                                        >
                                            {question.is_active ? 'Aktif' : 'Nonaktif'}
                                        </span>
                                    </td>
                                    <td style={{ textAlign: 'right' }}>
                                        <div className="flex justify-end gap-2">
                                            <button
                                                type="button"
                                                onClick={() => startEdit(question)}
                                                className="btn btn--ghost btn--sm"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => remove(question)}
                                                className="btn btn--ghost btn--sm"
                                            >
                                                <span className="text-rose-600">Hapus</span>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {questions.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="text-center text-sm text-slate-500">
                                        Bank soal masih kosong. Tambahkan soal satu per satu atau impor massal dari teks.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            {open && (
                <div className="modal" role="presentation">
                    <div className="modal__backdrop" aria-hidden="true" />
                    <form onSubmit={submit} className="modal__card modal__card--md">
                        <header className="modal__head">
                            <div className="min-w-0">
                                <h2 className="modal__title">{editing ? 'Edit soal' : 'Soal baru'}</h2>
                                <p className="modal__sub">Satu kunci jawaban, opsi E opsional.</p>
                            </div>
                        </header>

                        <div className="modal__body">
                            <label>
                                Babak
                                <select
                                    value={form.data.round_id}
                                    onChange={(e) => form.setData('round_id', e.target.value)}
                                >
                                    <option value="">Tanpa babak (bank soal umum)</option>
                                    {rounds.map((round) => (
                                        <option key={round.id} value={round.id}>
                                            {round.name}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="mt-3">
                                Pertanyaan
                                <textarea
                                    value={form.data.question_text}
                                    onChange={(e) => form.setData('question_text', e.target.value)}
                                    rows={3}
                                    required
                                />
                                {form.errors.question_text && (
                                    <span className="mt-1 block text-xs text-rose-600">{form.errors.question_text}</span>
                                )}
                            </label>

                            <label className="mt-3">
                                Gambar soal (opsional)
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={(e) => form.setData('image', e.target.files?.[0] ?? null)}
                                />
                                <span className="cbt-small cbt-muted">
                                    JPG/PNG/WebP, maks 4 MB. Dipakai untuk soal bergambar.
                                </span>
                                {editing?.image_url && (
                                    <span className="mt-2 flex items-center gap-3">
                                        <img
                                            src={editing.image_url}
                                            alt="Gambar soal saat ini"
                                            style={{ maxHeight: 120, borderRadius: 8 }}
                                        />
                                        <label className="flex items-center gap-2 text-xs">
                                            <input
                                                type="checkbox"
                                                checked={Boolean(form.data.remove_image)}
                                                onChange={(e) => form.setData('remove_image', e.target.checked)}
                                            />
                                            Hapus gambar
                                        </label>
                                    </span>
                                )}
                                {form.errors.image && (
                                    <span className="mt-1 block text-xs text-rose-600">{form.errors.image}</span>
                                )}
                            </label>

                            <div className="mt-3 grid gap-2">
                                {['A', 'B', 'C', 'D', 'E'].map((key) => (
                                    <div key={key} className="flex items-center gap-2">
                                        <span className="w-5 flex-none font-bold text-slate-500">{key}</span>
                                        <input
                                            value={form.data.options[key] ?? ''}
                                            onChange={(e) =>
                                                form.setData('options', { ...form.data.options, [key]: e.target.value })
                                            }
                                            placeholder={key === 'E' ? 'Opsional' : `Opsi ${key}`}
                                            required={key !== 'E'}
                                        />
                                    </div>
                                ))}
                            </div>

                            <div className="mt-3 grid gap-3 sm:grid-cols-2">
                                <label>
                                    Kunci jawaban
                                    <select
                                        value={form.data.answer_key}
                                        onChange={(e) => form.setData('answer_key', e.target.value)}
                                    >
                                        {['A', 'B', 'C', 'D', 'E'].map((key) => (
                                            <option key={key} value={key}>
                                                {key}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label className="self-end pb-2">
                                    <input
                                        type="checkbox" className="accent-[#064b3d]"
                                        checked={form.data.is_active}
                                        onChange={(e) => form.setData('is_active', e.target.checked)}
                                        style={{ width: 16, height: 16, verticalAlign: '-2px' }}
                                    />
                                    <span className="ml-2">Soal aktif</span>
                                </label>
                            </div>

                            <label className="mt-3">
                                Pembahasan (opsional)
                                <textarea
                                    value={form.data.explanation}
                                    onChange={(e) => form.setData('explanation', e.target.value)}
                                    rows={2}
                                />
                            </label>
                        </div>

                        <footer className="modal__foot">
                            <button type="button" onClick={() => setOpen(false)} className="btn btn--ghost btn--sm">
                                Batal
                            </button>
                            <button type="submit" disabled={form.processing} className="btn btn--dark btn--sm">
                                {form.processing ? 'Menyimpan…' : 'Simpan soal'}
                            </button>
                        </footer>
                    </form>
                </div>
            )}

            {fileOpen && (
                <div className="modal" role="presentation">
                    <div className="modal__backdrop" aria-hidden="true" />
                    <form onSubmit={submitFileImport} className="modal__card modal__card--md">
                        <header className="modal__head">
                            <div className="min-w-0">
                                <h2 className="modal__title">Impor bank soal dari berkas</h2>
                                <p className="modal__sub">
                                    Unduh <a href="/admin/elearning/soal/template" className="font-semibold underline">template CSV</a>,
                                    isi satu baris per soal, lalu unggah di sini. Kolom <span className="font-mono">babak</span> boleh
                                    memilih babak yang sudah ada di mapel ini.
                                </p>
                            </div>
                        </header>

                        <div className="modal__body">
                            <label>
                                Berkas CSV
                                <input
                                    type="file"
                                    accept=".csv,text/csv,text/plain"
                                    onChange={(e) => fileImporter.setData('file', e.target.files?.[0] ?? null)}
                                    required
                                />
                                {fileImporter.errors.file && (
                                    <span className="mt-1 block text-xs text-rose-600">{fileImporter.errors.file}</span>
                                )}
                            </label>

                            <label className="mt-3">
                                Babak tujuan (bila kolom babak kosong)
                                <select
                                    value={fileImporter.data.round_id}
                                    onChange={(e) => fileImporter.setData('round_id', e.target.value)}
                                >
                                    <option value="">Tanpa babak (bank soal umum)</option>
                                    {rounds.map((round) => (
                                        <option key={round.id} value={round.id}>
                                            {round.name}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </div>

                        <footer className="modal__foot">
                            <button type="button" onClick={() => setFileOpen(false)} className="btn btn--ghost btn--sm">
                                Batal
                            </button>
                            <button type="submit" disabled={fileImporter.processing} className="btn btn--dark btn--sm">
                                {fileImporter.processing ? 'Mengimpor…' : 'Impor berkas'}
                            </button>
                        </footer>
                    </form>
                </div>
            )}

            {importOpen && (
                <div className="modal" role="presentation">
                    <div className="modal__backdrop" aria-hidden="true" />
                    <form onSubmit={submitImport} className="modal__card modal__card--lg">
                        <header className="modal__head">
                            <div className="min-w-0">
                                <h2 className="modal__title">Impor massal soal</h2>
                                <p className="modal__sub">
                                    Pisahkan tiap soal dengan satu baris kosong. Format: pertanyaan, opsi A–D (opsional E),
                                    lalu <span className="font-mono">Kunci: C</span> dan baris pembahasan bila ada.
                                </p>
                            </div>
                        </header>

                        <div className="modal__body">
                            <label>
                                Masukkan ke babak
                                <select
                                    value={importer.data.round_id}
                                    onChange={(e) => importer.setData('round_id', e.target.value)}
                                >
                                    <option value="">Tanpa babak (bank soal umum)</option>
                                    {rounds.map((round) => (
                                        <option key={round.id} value={round.id}>
                                            {round.name}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="mt-3">
                                Teks soal
                                <textarea
                                    value={importer.data.text}
                                    onChange={(e) => importer.setData('text', e.target.value)}
                                    rows={14}
                                    placeholder={'Siapa penemu lampu pijar?\nA. Thomas Edison\nB. Albert Einstein\nC. Isaac Newton\nD. Nikola Tesla\nKunci: A\nPembahasan: Thomas Edison mematenkan lampu pijar komersial pertama.'}
                                    className="font-mono"
                                    required
                                />
                                {importer.errors.text && (
                                    <span className="mt-1 block text-xs text-rose-600">{importer.errors.text}</span>
                                )}
                            </label>
                        </div>

                        <footer className="modal__foot">
                            <button type="button" onClick={() => setImportOpen(false)} className="btn btn--ghost btn--sm">
                                Batal
                            </button>
                            <button type="submit" disabled={importer.processing} className="btn btn--dark btn--sm">
                                {importer.processing ? 'Mengimpor…' : 'Impor soal'}
                            </button>
                        </footer>
                    </form>
                </div>
            )}
        </AppLayout>
    );
}
