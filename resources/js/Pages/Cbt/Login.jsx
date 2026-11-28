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
            <div className="cbt-auth cbt-auth--center">
                <div className="cbt-auth__card">
                    <p className="cbt-eyebrow">Portal peserta</p>
                    <h1>Masuk ujian</h1>
                    <p className="cbt-small cbt-muted">
                        Gunakan username dan password yang diberikan panitia. Akun ini hanya untuk portal ujian,
                        bukan akun pendaftaran sekolah.
                    </p>

                    <form onSubmit={submit} className="cbt-form">
                        <div className="cbt-field">
                            <label htmlFor="username" className="cbt-label">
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
                                className="cbt-input"
                                placeholder="mis. fpm-12345"
                                required
                            />
                        </div>

                        <div className="cbt-field">
                            <label htmlFor="password" className="cbt-label">
                                Password
                            </label>
                            <input
                                id="password"
                                type="password"
                                autoComplete="current-password"
                                value={data.password}
                                onChange={(event) => setData('password', event.target.value)}
                                className="cbt-input"
                                placeholder="Password dari panitia"
                                required
                            />
                        </div>

                        {errors.username && <p className="cbt-error">{errors.username}</p>}
                        {errors.password && <p className="cbt-error">{errors.password}</p>}

                        <button type="submit" disabled={processing} className="cbt-btn cbt-btn--block">
                            {processing ? 'Memproses…' : 'Masuk'}
                        </button>
                    </form>
                </div>

                <p className="cbt-auth__help">
                    Lupa username atau password? Hubungi panitia via WhatsApp 0856-0858-9057.
                </p>
            </div>
        </CbtLayout>
    );
}
