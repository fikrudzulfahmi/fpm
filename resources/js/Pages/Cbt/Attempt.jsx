import { Head, router } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { subjectTheme } from '../../lib/olympiadTheme';

/** Ambil token CSRF dari cookie Laravel (XSRF-TOKEN) untuk fetch AJAX. */
function csrfToken() {
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);

    return match ? decodeURIComponent(match[1]) : '';
}

function formatClock(seconds) {
    const safe = Math.max(0, seconds);
    const h = Math.floor(safe / 3600);
    const m = Math.floor((safe % 3600) / 60);
    const s = safe % 60;

    return h > 0
        ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
        : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function CbtAttempt({ attempt, questions = [], answers = {} }) {
    const theme = subjectTheme(attempt.subject);
    const [picked, setPicked] = useState(answers ?? {});
    const [active, setActive] = useState(0);
    const [secondsLeft, setSecondsLeft] = useState(attempt.seconds_left ?? 0);
    const [saving, setSaving] = useState(null);
    const [offline, setOffline] = useState(false);
    const [confirmFinish, setConfirmFinish] = useState(false);
    const submitted = useRef(false);

    const answeredCount = useMemo(
        () => Object.values(picked).filter((value) => value !== null && value !== '').length,
        [picked]
    );

    const finish = () => {
        if (submitted.current) {
            return;
        }

        submitted.current = true;
        router.post(`/olimpiade/ujian/${attempt.token}/selesai`);
    };

    useEffect(() => {
        if (secondsLeft <= 0) {
            return undefined;
        }

        const timer = window.setInterval(() => {
            setSecondsLeft((value) => Math.max(0, value - 1));
        }, 1000);

        return () => window.clearInterval(timer);
    }, [secondsLeft > 0]);

    useEffect(() => {
        if (secondsLeft === 0) {
            finish();
        }
    }, [secondsLeft]);

    useEffect(() => {
        const warn = (event) => {
            event.preventDefault();
            event.returnValue = '';
        };

        window.addEventListener('beforeunload', warn);

        return () => window.removeEventListener('beforeunload', warn);
    }, []);

    const choose = async (questionId, displayed) => {
        setPicked((prev) => ({ ...prev, [questionId]: displayed }));
        setSaving(questionId);

        try {
            const response = await fetch(`/olimpiade/ujian/${attempt.token}/jawab`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-XSRF-TOKEN': csrfToken(),
                },
                credentials: 'same-origin',
                body: JSON.stringify({ question_id: questionId, choice: displayed }),
            });

            if (!response.ok) {
                throw new Error(String(response.status));
            }

            setOffline(false);
        } catch (error) {
            setOffline(true);
        } finally {
            setSaving(null);
        }
    };

    const current = questions[active];
    const lowTime = secondsLeft <= 300;

    return (
        <>
            <Head title={`Ujian ${attempt.subject}`} />

            <div className="min-h-screen bg-slate-100">
                <header className={`bg-gradient-to-r ${theme.gradient} px-4 py-3 text-white shadow-md sm:px-6`}>
                    <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
                        <div>
                            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/70">
                                {attempt.subject}
                                {attempt.round ? ` · ${attempt.round}` : ''}
                            </p>
                            <p className="text-sm font-semibold">{attempt.participant}</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold ring-1 ring-white/25">
                                {answeredCount}/{attempt.total} terjawab
                            </span>
                            <span
                                className={`rounded-lg px-3 py-1.5 font-mono text-base font-bold ${
                                    lowTime ? 'bg-rose-600 text-white' : 'bg-white/15 text-white ring-1 ring-white/25'
                                }`}
                                aria-live="polite"
                            >
                                {formatClock(secondsLeft)}
                            </span>
                        </div>
                    </div>
                </header>

                {(offline || saving) && (
                    <div className="mx-auto max-w-5xl px-4 pt-3 sm:px-6">
                        <p
                            className={`rounded-lg px-3 py-2 text-xs font-medium ${
                                offline ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                            }`}
                        >
                            {offline
                                ? 'Jawaban belum tersimpan. Periksa koneksi, lalu pilih ulang jawaban.'
                                : 'Menyimpan jawaban…'}
                        </p>
                    </div>
                )}

                <main className="mx-auto grid max-w-5xl gap-4 px-4 py-4 sm:px-6 lg:grid-cols-[1fr_220px]">
                    <section className="rounded-2xl bg-white p-5 shadow-sm">
                        {current ? (
                            <>
                                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                                    Soal {active + 1} dari {attempt.total}
                                </p>
                                <h1 className="mt-2 whitespace-pre-line text-base font-semibold leading-relaxed text-slate-900">
                                    {current.text}
                                </h1>

                                <div className="mt-4 space-y-2">
                                    {current.options.map((option, index) => {
                                        const letter = String.fromCharCode(65 + index);
                                        const chosen = picked[current.id] === letter;

                                        return (
                                            <button
                                                key={option.key}
                                                type="button"
                                                onClick={() => choose(current.id, letter)}
                                                className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${
                                                    chosen
                                                        ? `${theme.border} ${theme.soft} ${theme.text} font-semibold`
                                                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                                                }`}
                                            >
                                                <span
                                                    className={`mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full text-xs font-bold ${
                                                        chosen ? `${theme.dot} text-white` : 'bg-slate-100 text-slate-600'
                                                    }`}
                                                >
                                                    {letter}
                                                </span>
                                                <span className="whitespace-pre-line">{option.text}</span>
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="mt-5 flex items-center justify-between gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setActive((value) => Math.max(0, value - 1))}
                                        disabled={active === 0}
                                        className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 disabled:opacity-40"
                                    >
                                        ← Sebelumnya
                                    </button>
                                    {active < questions.length - 1 ? (
                                        <button
                                            type="button"
                                            onClick={() => setActive((value) => Math.min(questions.length - 1, value + 1))}
                                            className={`rounded-lg ${theme.button} px-4 py-2 text-sm font-semibold text-white`}
                                        >
                                            Berikutnya →
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => setConfirmFinish(true)}
                                            className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                                        >
                                            Selesai & kumpulkan
                                        </button>
                                    )}
                                </div>
                            </>
                        ) : (
                            <p className="text-sm text-slate-500">Soal tidak tersedia.</p>
                        )}
                    </section>

                    <aside className="rounded-2xl bg-white p-4 shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Nomor soal</p>
                        <div className="mt-2 grid grid-cols-5 gap-1.5">
                            {questions.map((question, index) => {
                                const done = Boolean(picked[question.id]);

                                return (
                                    <button
                                        key={question.id}
                                        type="button"
                                        onClick={() => setActive(index)}
                                        className={`h-8 rounded-md text-xs font-bold ${
                                            index === active
                                                ? 'bg-slate-900 text-white'
                                                : done
                                                  ? `${theme.dot} text-white`
                                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                        }`}
                                    >
                                        {index + 1}
                                    </button>
                                );
                            })}
                        </div>
                        <button
                            type="button"
                            onClick={() => setConfirmFinish(true)}
                            className="mt-4 w-full rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                        >
                            Kumpulkan jawaban
                        </button>
                        <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
                            Jawaban tersimpan otomatis. Ujian terkumpul sendiri saat waktu habis.
                        </p>
                    </aside>
                </main>
            </div>

            {confirmFinish && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 px-4">
                    <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
                        <h2 className="text-base font-bold text-slate-900">Kumpulkan jawaban?</h2>
                        <p className="mt-1 text-sm text-slate-600">
                            {answeredCount} dari {attempt.total} soal terjawab. Setelah dikumpulkan, jawaban tidak
                            dapat diubah.
                        </p>
                        <div className="mt-4 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setConfirmFinish(false)}
                                className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-600"
                            >
                                Periksa lagi
                            </button>
                            <button
                                type="button"
                                onClick={finish}
                                className="rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                            >
                                Ya, kumpulkan
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
