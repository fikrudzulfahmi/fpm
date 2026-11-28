import { Head, router } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import QuestionText from '../../Components/Cbt/QuestionText';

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

export default function CbtAttempt({ attempt, questions = [], answers = {}, flags = [] }) {
    const [picked, setPicked] = useState(answers ?? {});
    const [flagged, setFlagged] = useState(() => new Set((flags ?? []).map(Number)));
    const [active, setActive] = useState(0);
    const [secondsLeft, setSecondsLeft] = useState(attempt.seconds_left ?? 0);
    const [saving, setSaving] = useState(null);
    const [offline, setOffline] = useState(false);
    const [confirmFinish, setConfirmFinish] = useState(false);
    const submitted = useRef(false);

    const total = attempt.total ?? questions.length;

    const answeredCount = useMemo(
        () => questions.filter((question) => Boolean(picked[question.id])).length,
        [picked, questions]
    );

    const flaggedCount = flagged.size;
    const emptyCount = Math.max(0, total - answeredCount);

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

    const toggleFlag = async (questionId) => {
        const next = !flagged.has(questionId);

        setFlagged((prev) => {
            const copy = new Set(prev);
            next ? copy.add(questionId) : copy.delete(questionId);

            return copy;
        });

        try {
            const response = await fetch(`/olimpiade/ujian/${attempt.token}/tanda`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-XSRF-TOKEN': csrfToken(),
                },
                credentials: 'same-origin',
                body: JSON.stringify({ question_id: questionId, flagged: next }),
            });

            if (!response.ok) {
                throw new Error(String(response.status));
            }

            setOffline(false);
        } catch (error) {
            setFlagged((prev) => {
                const copy = new Set(prev);
                next ? copy.delete(questionId) : copy.add(questionId);

                return copy;
            });
            setOffline(true);
        }
    };

    const current = questions[active];
    const lowTime = secondsLeft <= 300;
    const isLast = active >= questions.length - 1;
    const progress = total > 0 ? Math.round((answeredCount / total) * 100) : 0;

    const goTo = (index) => {
        if (index < 0 || index >= questions.length) {
            return;
        }

        setActive(index);

        if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const skipAhead = () => {
        const next = questions.findIndex((question) => !picked[question.id]);

        goTo(next === -1 ? Math.min(active + 1, questions.length - 1) : next);
    };

    return (
        <>
            <Head title={`Ujian ${attempt.subject}`} />

            <div className="cbt-app cbt-exam">
                <header className="ex-bar">
                    <div className="cbt-wrap cbt-wrap--wide ex-bar__in">
                        <div className="ex-bar__id">
                            <p className="ex-bar__kicker">
                                {attempt.subject}
                                {attempt.round ? ` · ${attempt.round}` : ''}
                            </p>
                            <p className="ex-bar__who">{attempt.participant}</p>
                        </div>
                        <div className="ex-bar__right">
                            <span className="ex-progresslabel">
                                {answeredCount}/{total} terjawab
                            </span>
                            <span className={`ex-timer${lowTime ? ' is-low' : ''}`} aria-live="polite">
                                <span>Sisa</span>
                                {formatClock(secondsLeft)}
                            </span>
                        </div>
                    </div>
                    <div className="ex-progress" role="presentation">
                        <div className="ex-progress__fill" style={{ width: `${progress}%` }} />
                    </div>
                </header>

                {(offline || saving) && (
                    <div className="cbt-wrap cbt-wrap--wide ex-sync">
                        <p className={offline ? 'ex-sync__text is-bad' : 'ex-sync__text'}>
                            {offline
                                ? 'Jawaban belum tersimpan. Periksa koneksi, lalu pilih ulang jawaban.'
                                : 'Menyimpan jawaban…'}
                        </p>
                    </div>
                )}

                <main className="cbt-wrap cbt-wrap--wide ex-main">
                    <section className="ex-card">
                        {current ? (
                            <>
                                <div className="ex-card__top">
                                    <p className="ex-count">
                                        Soal <b>{active + 1}</b> <span>dari {total}</span>
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => toggleFlag(current.id)}
                                        aria-pressed={flagged.has(current.id)}
                                        className={`ex-flag${flagged.has(current.id) ? ' is-on' : ''}`}
                                    >
                                        <svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true">
                                            <path
                                                d="M3.5 2v12M3.5 3h7l-1 2 1 2h-7"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.6"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                        {flagged.has(current.id) ? 'Ditandai' : 'Tandai ragu-ragu'}
                                    </button>
                                </div>

                                <div className="ex-q" role="heading" aria-level={1}>
                                    <QuestionText text={current.text} />
                                </div>

                                {current.image && (
                                    <figure className="ex-figure">
                                        <img src={current.image} alt="Ilustrasi soal" loading="lazy" />
                                    </figure>
                                )}

                                <div className="ex-opts">
                                    {current.options.map((option, index) => {
                                        const letter = String.fromCharCode(65 + index);
                                        const chosen = picked[current.id] === letter;

                                        return (
                                            <button
                                                key={option.key}
                                                type="button"
                                                onClick={() => choose(current.id, letter)}
                                                aria-pressed={chosen}
                                                className={`ex-opt${chosen ? ' is-on' : ''}`}
                                            >
                                                <span className="ex-opt__k">{letter}</span>
                                                <span className="ex-opt__t">{option.text}</span>
                                                {chosen && (
                                                    <svg
                                                        className="ex-opt__mark"
                                                        width="16"
                                                        height="16"
                                                        viewBox="0 0 16 16"
                                                        aria-hidden="true"
                                                    >
                                                        <path
                                                            d="M3.5 8.5l3 3 6-7"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            strokeWidth="1.9"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                        />
                                                    </svg>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="ex-foot">
                                    <button
                                        type="button"
                                        onClick={() => goTo(active - 1)}
                                        disabled={active === 0}
                                        className="cbt-btn cbt-btn--outline cbt-btn--sm"
                                    >
                                        Sebelumnya
                                    </button>

                                    <button type="button" onClick={skipAhead} className="ex-skip">
                                        Lewati soal
                                    </button>

                                    {isLast ? (
                                        <button
                                            type="button"
                                            onClick={() => setConfirmFinish(true)}
                                            className="cbt-btn cbt-btn--sm"
                                        >
                                            Selesai
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => goTo(active + 1)}
                                            className="cbt-btn cbt-btn--sm"
                                        >
                                            Berikutnya
                                        </button>
                                    )}
                                </div>
                            </>
                        ) : (
                            <p className="cbt-small cbt-muted">Soal tidak tersedia.</p>
                        )}
                    </section>

                    <aside className="ex-side">
                        <div className="ex-side__head">
                            <p className="ex-side__title">Nomor soal</p>
                            <p className="ex-side__count">
                                {answeredCount}/{total}
                            </p>
                        </div>

                        <div className="ex-grid">
                            {questions.map((question, index) => {
                                const done = Boolean(picked[question.id]);
                                const marked = flagged.has(question.id);
                                const classes = [
                                    'ex-num',
                                    done ? 'is-done' : '',
                                    marked ? 'is-flag' : '',
                                    index === active ? 'is-now' : '',
                                ]
                                    .filter(Boolean)
                                    .join(' ');

                                return (
                                    <button
                                        key={question.id}
                                        type="button"
                                        onClick={() => goTo(index)}
                                        aria-current={index === active ? 'step' : undefined}
                                        aria-label={`Soal ${index + 1}${done ? ', sudah dijawab' : ', belum dijawab'}${
                                            marked ? ', ditandai' : ''
                                        }`}
                                        className={classes}
                                    >
                                        {index + 1}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="ex-legend">
                            <span>
                                <i className="ex-dot is-done" /> Terjawab
                            </span>
                            <span>
                                <i className="ex-dot" /> Kosong
                            </span>
                            <span>
                                <i className="ex-dot is-flag" /> Ditandai
                            </span>
                            <span>
                                <i className="ex-dot is-now" /> Saat ini
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={() => setConfirmFinish(true)}
                            className={`cbt-btn cbt-btn--block ex-submit${
                                answeredCount === total && total > 0 ? '' : ' cbt-btn--outline'
                            }`}
                        >
                            Kumpulkan jawaban
                        </button>
                        <p className="ex-side__note">
                            Jawaban tersimpan otomatis. Ujian terkumpul sendiri saat waktu habis.
                        </p>
                    </aside>
                </main>
            </div>

            {confirmFinish &&
                createPortal(
                    <div className="ex-modal" role="dialog" aria-modal="true" aria-labelledby="ex-modal-title">
                        <div className="ex-modal__card">
                            <p className="ex-modal__kicker">Konfirmasi</p>
                            <h2 className="ex-modal__title" id="ex-modal-title">
                                Kumpulkan jawaban?
                            </h2>
                            <p className="ex-modal__lead">
                                Setelah dikumpulkan, jawaban tidak dapat diubah lagi.
                            </p>

                            <div className="ex-modal__sum">
                                <div className="ex-modal__cell">
                                    <b>{answeredCount}</b>
                                    <span>Terjawab</span>
                                </div>
                                <div className="ex-modal__cell">
                                    <b>{emptyCount}</b>
                                    <span>Kosong</span>
                                </div>
                                <div className="ex-modal__cell">
                                    <b>{flaggedCount}</b>
                                    <span>Ditandai</span>
                                </div>
                            </div>

                            <div className="ex-modal__act">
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
                    </div>,
                    document.body
                )}
        </>
    );
}
