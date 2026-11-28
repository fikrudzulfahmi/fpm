import React from 'react';

const LEADER = /\s*\.{3,}\s*/;

/** Baris "1. a. Memiliki ... lanjut ke nomor 2" jadi nomor + butir berhuruf. */
const STEP = /^(\d+)\.\s+([a-h])\.\s+(.+)$/;
const LETTER = /^([a-h])\.\s+(.+)$/;

function Leader({ text }) {
    const parts = String(text).split(LEADER);

    if (parts.length !== 2 || !parts[1].trim()) {
        return <span className="qdik__text">{text}</span>;
    }

    return (
        <>
            <span className="qdik__text">{parts[0].trim()}</span>
            <span className="qdik__dots" aria-hidden="true" />
            <span className="qdik__target">{parts[1].trim()}</span>
        </>
    );
}

/**
 * Teks soal sering memuat daftar pengamatan, tabel sederhana, atau kunci
 * dikotom. Komponen ini memecah teks menjadi paragraf, butir "•", dan
 * butir bernomor/berhuruf agar mudah dibaca tanpa mengubah isi kalimat.
 */
export default function QuestionText({ text = '', className = '' }) {
    const lines = String(text)
        .split(/\n+/)
        .map((line) => line.trim())
        .filter(Boolean);

    const blocks = [];

    const pushLetter = (step, item) => {
        if (!step.letters) {
            step.letters = [];
        }
        step.letters.push(item);
    };

    lines.forEach((line) => {
        const step = STEP.exec(line);

        if (step) {
            blocks.push({
                type: 'step',
                num: step[1],
                letters: [{ letter: step[2], text: step[3] }],
            });

            return;
        }

        const letter = LETTER.exec(line);

        if (letter) {
            const last = blocks[blocks.length - 1];

            if (last?.type === 'step') {
                pushLetter(last, { letter: letter[1], text: letter[2] });
            } else {
                blocks.push({ type: 'step', num: null, letters: [{ letter: letter[1], text: letter[2] }] });
            }

            return;
        }

        if (line.startsWith('•')) {
            const item = line.replace(/^•\s*/, '');
            const last = blocks[blocks.length - 1];

            if (last?.type === 'bullets') {
                last.items.push(item);
            } else {
                blocks.push({ type: 'bullets', items: [item] });
            }

            return;
        }

        blocks.push({ type: 'p', text: line });
    });

    return (
        <div className={`qtext${className ? ` ${className}` : ''}`}>
            {blocks.map((block, index) => {
                if (block.type === 'bullets') {
                    return (
                        <ul key={`b${index}`} className="qlist qlist--bullets">
                            {block.items.map((item, i) => (
                                <li key={i}>
                                    <Leader text={item} />
                                </li>
                            ))}
                        </ul>
                    );
                }

                if (block.type === 'step') {
                    return (
                        <div key={`s${index}`} className="qdik">
                            {block.num && <span className="qdik__num">{block.num}.</span>}
                            <ul className="qdik__list">
                                {block.letters.map((item, i) => (
                                    <li key={i} className="qdik__row">
                                        <span className="qdik__letter">{item.letter}.</span>
                                        <Leader text={item.text} />
                                    </li>
                                ))}
                            </ul>
                        </div>
                    );
                }

                return (
                    <p key={`p${index}`}>{block.text}</p>
                );
            })}
        </div>
    );
}
