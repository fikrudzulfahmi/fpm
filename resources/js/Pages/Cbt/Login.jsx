import { useForm } from '@inertiajs/react';
import CbtLayout from '../../Layouts/CbtLayout';

export default function CbtLogin() {
    const { data, setData, post, processing, errors } = useForm({
        username: '',
        password: '',
    });

    const submit = (event) => {
        event.preventDefault();
        post('/olimpiade/masuk');
    };

    return (
        <CbtLayout title="Masuk Ujian">
            <div className="mx-auto max-w-md">
                <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-7">
                    <h1 className="text-lg font-bold text-slate-900">Masuk ujian</h1>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                        Gunakan username dan password yang diberikan panitia. Akun ini hanya untuk portal ujian,
                        bukan akun pendaftaran sekolah.
                    </p>

                    <form onSubmit={submit} className="mt-5 space-y-4">
                        <div>
                            <label htmlFor="username" className="text-xs font-semibold text-slate-700">
                                Username
                            </label>
                            <input
                                id="username"
                                type="text"
                                autoComplete="username"
                                autoCapitalize="none"
                                spellCheck={false}
                                value={data.username}
                                onChange={(event) => setData('username', event.target.value)}
                                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                                placeholder="mis. fpm-12345"
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="password" className="text-xs font-semibold text-slate-700">
                                Password
                            </label>
                            <input
                                id="password"
                                type="password"
                                autoComplete="current-password"
                                value={data.password}
                                onChange={(event) => setData('password', event.target.value)}
                                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                                placeholder="••••••"
                                required
                            />
                        </div>

                        {errors.username && (
                            <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800 ring-1 ring-rose-200">
                                {errors.username}
                            </p>
                        )}
                        {errors.password && (
                            <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800 ring-1 ring-rose-200">
                                {errors.password}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full rounded-lg bg-emerald-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-950 disabled:opacity-60"
                        >
                            {processing ? 'Memproses…' : 'Masuk'}
                        </button>
                    </form>
                </div>

                <p className="mt-4 text-center text-xs text-slate-500">
                    Lupa username atau password? Hubungi panitia via WhatsApp 0856-0858-9057.
                </p>
            </div>
        </CbtLayout>
    );
}
