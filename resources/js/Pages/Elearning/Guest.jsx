import { Head, useForm } from '@inertiajs/react';
import { subjectTheme } from '../../lib/olympiadTheme';

export default function ElearningGuest({ subjects = [] }) {
    const form = useForm({ guest_code: '', name: '', school: '' });

    const submit = (e) => {
        e.preventDefault();
        form.post('/elearning/tamu');
    };

    return (
        <>
            <Head title="Uji Coba Ujian Olimpiade" />

            <div className="min-h-screen bg-[#f6f1e4] px-4 py-10">
                <div className="mx-auto max-w-xl">
                    <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f3d33] via-[#14532d] to-[#052e23] px-7 py-7 text-white shadow-xl">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#e9d8a6]">
                            FPM XII 2027 · Uji coba
                        </p>
                        <h1 className="mt-1 text-2xl font-bold">Coba Ujian Olimpiade</h1>
                        <p className="mt-2 text-sm text-white/80">
                            Masukkan kode uji coba dari panitia untuk mencoba tampilan ujian. Hasil uji coba tidak
                            masuk penilaian resmi.
                        </p>
                    </div>

                    <form onSubmit={submit} className="mt-4 space-y-4 rounded-3xl bg-white p-7 shadow-sm ring-1 ring-[#e6dcc3]">
                        <label className="block text-sm">
                            <span className="font-semibold text-slate-700">Kode uji coba</span>
                            <input
                                value={form.data.guest_code}
                                onChange={(e) => form.setData('guest_code', e.target.value.toUpperCase())}
                                placeholder="Contoh: COBA-IPA"
                                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm uppercase tracking-wide"
                                required
                            />
                            {form.errors.guest_code && (
                                <span className="mt-1 block text-xs text-rose-600">{form.errors.guest_code}</span>
                            )}
                        </label>

                        <label className="block text-sm">
                            <span className="font-semibold text-slate-700">Nama peserta</span>
                            <input
                                value={form.data.name}
                                onChange={(e) => form.setData('name', e.target.value)}
                                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                required
                            />
                            {form.errors.name && <span className="mt-1 block text-xs text-rose-600">{form.errors.name}</span>}
                        </label>

                        <label className="block text-sm">
                            <span className="font-semibold text-slate-700">Asal sekolah</span>
                            <input
                                value={form.data.school}
                                onChange={(e) => form.setData('school', e.target.value)}
                                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                required
                            />
                            {form.errors.school && <span className="mt-1 block text-xs text-rose-600">{form.errors.school}</span>}
                        </label>

                        <button
                            type="submit"
                            disabled={form.processing}
                            className="w-full rounded-lg bg-[#0f3d33] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#14532d] disabled:opacity-60"
                        >
                            {form.processing ? 'Menyiapkan…' : 'Mulai uji coba'}
                        </button>
                    </form>

                    {subjects.length > 0 && (
                        <div className="mt-4 rounded-2xl bg-white/70 px-5 py-4 ring-1 ring-[#e6dcc3]">
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Mapel yang bisa dicoba
                            </p>
                            <ul className="mt-2 space-y-1.5">
                                {subjects.map((subject) => {
                                    const theme = subjectTheme(subject.name);

                                    return (
                                        <li key={subject.id} className="flex items-center gap-2 text-sm text-slate-700">
                                            <span className={`h-2 w-2 rounded-full ${theme.dot}`} />
                                            {subject.name}
                                            <span className="text-xs text-slate-500">
                                                · {subject.questions_to_serve} soal · {subject.duration_minutes} menit
                                            </span>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    )}

                    <p className="mt-4 text-center text-xs text-slate-500">
                        Peserta resmi masuk lewat akun sekolah di{' '}
                        <a href="/login" className="font-semibold text-emerald-800 hover:underline">
                            halaman login FPM
                        </a>
                        .
                    </p>
                </div>
            </div>
        </>
    );
}
