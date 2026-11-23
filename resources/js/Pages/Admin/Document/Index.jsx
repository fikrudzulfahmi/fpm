import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '../../../Layouts/AppLayout';
import ConfirmDialog from '../../../Components/ConfirmDialog';
import Field from '../../../Components/Field';
import Modal from '../../../Components/Modal';
import { useToast } from '../../../Components/Toast';

const EMPTY = {
    title: '',
    category: 'juknis',
    competition_id: '',
    description: '',
    sort_order: 0,
    is_public: true,
    file: null,
};

export default function DocumentIndex({ documents = [], competitions = [], categories = [] }) {
    const [panel, setPanel] = useState(null); // 'create'
    const [editing, setEditing] = useState(null);
    const [deleting, setDeleting] = useState(null);

    const toast = useToast();

    const createForm = useForm({ ...EMPTY });
    const editForm = useForm({ ...EMPTY });

    const openCreate = () => {
        createForm.reset();
        createForm.clearErrors();
        setPanel('create');
    };

    const startEdit = (doc) => {
        editForm.setData({
            title: doc.title,
            category: doc.category,
            competition_id: doc.competition_id ? String(doc.competition_id) : '',
            description: doc.description ?? '',
            sort_order: doc.sort_order ?? 0,
            is_public: doc.is_public,
            file: null,
        });
        editForm.clearErrors();
        setEditing(doc);
    };

    const submitCreate = (event) => {
        event.preventDefault();
        createForm.post('/admin/berkas', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                createForm.reset();
                setPanel(null);
                toast.success('Berkas diunggah dan sudah tampil di halaman unduhan.');
            },
            onError: () => toast.error('Berkas gagal diunggah. Periksa isian dan ukuran berkas.'),
        });
    };

    const submitEdit = (event) => {
        event.preventDefault();
        editForm.transform((data) => ({ ...data, _method: 'put' }));
        editForm.post(`/admin/berkas/${editing.id}`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setEditing(null);
                toast.success('Berkas diperbarui.');
            },
            onError: () => toast.error('Perubahan gagal disimpan.'),
        });
    };

    const confirmDelete = () => {
        const doc = deleting;
        setDeleting(null);
        if (doc) {
            router.delete(`/admin/berkas/${doc.id}`, {
                preserveScroll: true,
                onSuccess: () => toast.success('Berkas dihapus.'),
            });
        }
    };

    return (
        <AppLayout title="Berkas Unduhan">
            <Head title="Berkas Unduhan" />

            <div className="page-head-row">
                <div>
                    <h2 className="page-title">Berkas &amp; Unduhan</h2>
                    <p className="text-sm text-slate-500">
                        Juknis, kisi-kisi, dan lampiran yang tampil di <Link href="/unduh" className="underline">/unduh</Link>.
                    </p>
                </div>
                <button type="button" className="btn btn--dark btn--sm" onClick={openCreate}>
                    Unggah berkas
                </button>
            </div>

            <div className="panel panel--flush">
                <div className="overflow-x-auto">
                    <table className="data-table">
                        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                            <tr>
                                <th className="px-4 py-2 font-semibold">Berkas</th>
                                <th className="px-4 py-2 font-semibold">Kategori</th>
                                <th className="px-4 py-2 font-semibold">Ukuran</th>
                                <th className="px-4 py-2 font-semibold">Unduhan</th>
                                <th className="px-4 py-2 font-semibold">Status</th>
                                <th className="px-4 py-2 font-semibold">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="data-table__body">
                            {documents.map((doc) => (
                                <tr key={doc.id}>
                                    <td className="px-4 py-3 align-top">
                                        <p className="font-semibold text-slate-800">{doc.title}</p>
                                        <p className="text-xs text-slate-500">
                                            {doc.file_name}
                                            {doc.competition ? ` · ${doc.competition}` : ''}
                                        </p>
                                        {doc.description && <p className="mt-1 text-xs text-slate-500">{doc.description}</p>}
                                    </td>
                                    <td className="px-4 py-3 align-top text-sm text-slate-600">{doc.category_label}</td>
                                    <td className="px-4 py-3 align-top text-sm text-slate-600">{doc.size_label}</td>
                                    <td className="px-4 py-3 align-top text-sm text-slate-600">{doc.download_count}</td>
                                    <td className="px-4 py-3 align-top">
                                        <span className={`badge badge--status ${doc.is_public ? 'badge--approved' : 'badge--neutral'}`}>
                                            {doc.is_public ? 'Tampil' : 'Disembunyikan'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 align-top">
                                        <div className="flex gap-2">
                                            <button type="button" className="btn btn--ghost btn--sm" onClick={() => startEdit(doc)}>
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                className="btn btn--ghost btn--sm text-rose-600"
                                                onClick={() => setDeleting(doc)}
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {documents.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-400">
                                        Belum ada berkas. Unggah juknis atau kisi-kisi pertama.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal
                open={panel === 'create'}
                onClose={() => setPanel(null)}
                title="Unggah berkas"
                subtitle="PDF maksimal 20 MB. Berkas langsung tampil di halaman unduhan publik."
                footer={
                    <>
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setPanel(null)}>
                            Batal
                        </button>
                        <button
                            type="submit"
                            form="document-create-form"
                            className="btn btn--dark btn--sm"
                            disabled={createForm.processing}
                        >
                            {createForm.processing ? 'Mengunggah…' : 'Unggah berkas'}
                        </button>
                    </>
                }
            >
                <form id="document-create-form" onSubmit={submitCreate} className="grid gap-3 sm:grid-cols-2">
                    <Field
                        className="sm:col-span-2"
                        label="Judul berkas"
                        name="title"
                        required
                        value={createForm.data.title}
                        onChange={(e) => createForm.setData('title', e.target.value)}
                        error={createForm.errors.title}
                        placeholder="Juknis FPM XII 2027"
                    />

                    <Field
                        label="Kategori"
                        name="category"
                        as="select"
                        value={createForm.data.category}
                        onChange={(e) => createForm.setData('category', e.target.value)}
                        error={createForm.errors.category}
                    >
                        {categories.map((category) => (
                            <option key={category.key} value={category.key}>
                                {category.label}
                            </option>
                        ))}
                    </Field>

                    <Field
                        label="Cabang lomba (opsional)"
                        name="competition_id"
                        as="select"
                        value={createForm.data.competition_id}
                        onChange={(e) => createForm.setData('competition_id', e.target.value)}
                        error={createForm.errors.competition_id}
                    >
                        <option value="">Semua cabang</option>
                        {competitions.map((competition) => (
                            <option key={competition.id} value={competition.id}>
                                {competition.name}
                            </option>
                        ))}
                    </Field>

                    <Field
                        className="sm:col-span-2"
                        label="Keterangan singkat (opsional)"
                        name="description"
                        value={createForm.data.description}
                        onChange={(e) => createForm.setData('description', e.target.value)}
                        error={createForm.errors.description}
                        placeholder="Ketentuan umum, alur pendaftaran, tata tertib"
                    />

                    <div className="sm:col-span-2">
                        <label htmlFor="document-file" className="mb-1 block text-xs font-medium text-slate-600">
                            Berkas
                        </label>
                        <input
                            id="document-file"
                            type="file"
                            accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip"
                            onChange={(e) => createForm.setData('file', e.target.files?.[0] ?? null)}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                        {createForm.errors.file && <p className="mt-1 text-xs text-rose-600">{createForm.errors.file}</p>}
                    </div>

                    <Field
                        label="Urutan tampil"
                        name="sort_order"
                        type="number"
                        min="0"
                        max="999"
                        value={createForm.data.sort_order}
                        onChange={(e) => createForm.setData('sort_order', e.target.value)}
                        error={createForm.errors.sort_order}
                        hint="Angka kecil tampil lebih dulu."
                    />

                    <label className="flex items-center gap-2 self-end pb-2 text-sm text-slate-600">
                        <input
                            type="checkbox"
                            checked={createForm.data.is_public}
                            onChange={(e) => createForm.setData('is_public', e.target.checked)}
                        />
                        Tampilkan di halaman publik
                    </label>
                </form>
            </Modal>

            <Modal
                open={Boolean(editing)}
                onClose={() => setEditing(null)}
                title="Edit berkas"
                subtitle={editing ? `File saat ini: ${editing.file_name}` : ''}
                footer={
                    <>
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditing(null)}>
                            Batal
                        </button>
                        <button
                            type="submit"
                            form="document-edit-form"
                            className="btn btn--dark btn--sm"
                            disabled={editForm.processing}
                        >
                            {editForm.processing ? 'Menyimpan…' : 'Simpan perubahan'}
                        </button>
                    </>
                }
            >
                <form id="document-edit-form" onSubmit={submitEdit} className="grid gap-3 sm:grid-cols-2">
                    <Field
                        className="sm:col-span-2"
                        label="Judul berkas"
                        name="edit-title"
                        required
                        value={editForm.data.title}
                        onChange={(e) => editForm.setData('title', e.target.value)}
                        error={editForm.errors.title}
                    />

                    <Field
                        label="Kategori"
                        name="edit-category"
                        as="select"
                        value={editForm.data.category}
                        onChange={(e) => editForm.setData('category', e.target.value)}
                        error={editForm.errors.category}
                    >
                        {categories.map((category) => (
                            <option key={category.key} value={category.key}>
                                {category.label}
                            </option>
                        ))}
                    </Field>

                    <Field
                        label="Cabang lomba (opsional)"
                        name="edit-competition_id"
                        as="select"
                        value={editForm.data.competition_id}
                        onChange={(e) => editForm.setData('competition_id', e.target.value)}
                        error={editForm.errors.competition_id}
                    >
                        <option value="">Semua cabang</option>
                        {competitions.map((competition) => (
                            <option key={competition.id} value={competition.id}>
                                {competition.name}
                            </option>
                        ))}
                    </Field>

                    <Field
                        className="sm:col-span-2"
                        label="Keterangan singkat (opsional)"
                        name="edit-description"
                        value={editForm.data.description}
                        onChange={(e) => editForm.setData('description', e.target.value)}
                        error={editForm.errors.description}
                    />

                    <Field
                        label="Urutan tampil"
                        name="edit-sort_order"
                        type="number"
                        min="0"
                        max="999"
                        value={editForm.data.sort_order}
                        onChange={(e) => editForm.setData('sort_order', e.target.value)}
                        error={editForm.errors.sort_order}
                    />

                    <label className="flex items-center gap-2 self-end pb-2 text-sm text-slate-600">
                        <input
                            type="checkbox"
                            checked={editForm.data.is_public}
                            onChange={(e) => editForm.setData('is_public', e.target.checked)}
                        />
                        Tampilkan di halaman publik
                    </label>

                    <div className="sm:col-span-2">
                        <label htmlFor="document-replace" className="mb-1 block text-xs font-medium text-slate-600">
                            Ganti berkas (opsional)
                        </label>
                        <input
                            id="document-replace"
                            type="file"
                            accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip"
                            onChange={(e) => editForm.setData('file', e.target.files?.[0] ?? null)}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                        {editForm.errors.file && <p className="mt-1 text-xs text-rose-600">{editForm.errors.file}</p>}
                    </div>
                </form>
            </Modal>

            <ConfirmDialog
                open={Boolean(deleting)}
                title="Hapus berkas?"
                message={deleting ? `${deleting.title} akan dihapus permanen dari halaman unduhan.` : ''}
                confirmLabel="Hapus berkas"
                onConfirm={confirmDelete}
                onClose={() => setDeleting(null)}
            />
        </AppLayout>
    );
}
