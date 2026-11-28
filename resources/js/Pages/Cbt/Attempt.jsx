import { Head, router } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';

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

            <div className="cbt-app cbt-exam">
                <header className="cbt-examhead">
                    <div className="cbt-wrap cbt-wrap--wide cbt-examhead__inner">
                        <div className="cbt-examhead__id">
                            <p className="cbt-examhead__kicker">
                                {attempt.subject}
                                {attempt.round ? ` · ${attempt.round}` : ''}
                            </p>
                            <p className="cbt-examhead__who">{attempt.participant}</p>
                        </div>
                        <div className="cbt-examhead__tools">
                            <span className="cbt-pill cbt-tnum">
                                {answeredCount}/{attempt.total} terjawab
                            </span>
                            <span className={`cbt-clock${lowTime ? ' cbt-clock--low' : ''}`} aria-live="polite">
                                <span className="cbt-clock__label">Sisa</span>
                                {formatClock(secondsLeft)}
                            </span>
                        </div>
                    </div>
                </header>

                {(offline || saving) && (
                    <div className="cbt-wrap cbt-wrap--wide cbt-savebar">
                        <div className={offline ? 'cbt-savebar--offline' : 'cbt-savebar--saving'}>
                            <p>
                                {offline
                                    ? 'Jawaban belum tersimpan. Periksa koneksi, lalu pilih ulang jawaban.'
                                    : 'Menyimpan jawaban…'}
                            </p>
                        </div>
                    </div>
                )}

                <main className="cbt-wrap cbt-wrap--wide cbt-examgrid">
                    <section className="cbt-question">
                        {current ? (
                            <>
                                <div className="cbt-qmeta">
                                    <span>
                                        Soal <strong>{active + 1}</strong> dari {attempt.total}
                                    </span>
                                    <span>{picked[current.id] ? 'Sudah dijawab' : 'Belum dijawab'}</span>
                                </div>
                                <h1 className="cbt-qtext">{current.text}</h1>

                                <div className="cbt-options">
                                    {current.options.map((option, index) => {
                                        const letter = String.fromCharCode(65 + index);
                                        const chosen = picked[current.id] === letter;

                                        return (
                                            <button
                                                key={option.key}
                                                type="button"
                                                onClick={() => choose(current.id, letter)}
                                                className={`cbt-option${chosen ? ' is-on' : ''}`}
                                            >
                                                <span className="cbt-option__key">{letter}</span>
                                                <span className="cbt-option__text">{option.text}</span>
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="cbt-stepnav">
                                    <button
                                        type="button"
                                        onClick={() => setActive((value) => Math.max(0, value - 1))}
                                        disabled={active === 0}
                                        className="cbt-btn cbt-btn--outline cbt-btn--sm"
                                    >
                                        ← Sebelumnya
                                    </button>
                                    {active < questions.length - 1 ? (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setActive((value) => Math.min(questions.length - 1, value + 1))
                                            }
                                            className="cbt-btn cbt-btn--sm"
                                        >
                                            Berikutnya →
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => setConfirmFinish(true)}
                                            className="cbt-btn cbt-btn--gold cbt-btn--sm"
                                        >
                                            Selesai &amp; kumpulkan
                                        </button>
                                    )}
                                </div>
                            </>
                        ) : (
                            <p className="cbt-small cbt-muted">Soal tidak tersedia.</p>
                        )}
                    </section>

                    <aside className="cbt-side">
                        <p className="cbt-side__title">Nomor soal</p>
                        <div className="cbt-navgrid">
                            {questions.map((question, index) => {
                                const done = Boolean(picked[question.id]);

                                return (
                                    <button
                                        key={question.id}
                                        type="button"
                                        onClick={() => setActive(index)}
                                        aria-current={index === active ? 'step' : undefined}
                                        aria-label={`Soal ${index + 1}${done ? ', sudah dijawab' : ', belum dijawab'}`}
                                        className={`cbt-navbtn${index === active ? ' is-active' : ''}${
                                            index !== active && done ? ' is-done' : ''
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
                            className="cbt-btn cbt-btn--gold cbt-btn--sm cbt-btn--block"
                        >
                            Kumpulkan jawaban
                        </button>
                        <p className="cbt-side__note">
                            Jawaban tersimpan otomatis. Ujian terkumpul sendiri saat waktu habis.
                        </p>
                    </aside>
                </main>
            </div>

            {confirmFinish && (
                <div className="cbt-modal">
                    <div className="cbt-modal__box">
                        <h2>Kumpulkan jawaban?</h2>
                        <p>
                            {answeredCount} dari {attempt.total} soal terjawab. Setelah dikumpulkan, jawaban tidak
                            dapat diubah.
                        </p>
                        <div className="cbt-modal__actions">
                            <button
                                type="button"
                                onClick={() => setConfirmFinish(false)}
                                className="cbt-btn cbt-btn--outline cbt-btn--sm"
                            >
                                Periksa lagi
                            </button>
                            <button type="button" onClick={finish} className="cbt-btn cbt-btn--sm">
                                Ya, kumpulkan
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
