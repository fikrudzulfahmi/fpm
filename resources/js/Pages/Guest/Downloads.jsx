import { Head, Link, usePage } from '@inertiajs/react';
import GuestLayout from '../../Layouts/GuestLayout';

const GROUP_META = {
    juknis: {
        title: 'Juknis',
        hint: 'Petunjuk teknis resmi: ketentuan umum, alur pendaftaran, dan tata tertib lomba.',
    },
    kisi_kisi: {
        title: 'Kisi-kisi',
        hint: 'Materi dan cakupan soal per cabang lomba, untuk persiapan peserta.',
    },
    lainnya: {
        title: 'Berkas lain',
        hint: 'Surat edaran, formulir, dan lampiran pendukung.',
    },
};

function FileGlyph() {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
            <path d="M14 3v5h5" />
            <path d="M9 14h6M9 17h4" />
        </svg>
    );
}

function DownloadGlyph() {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 4v10m0 0l4-4m-4 4l-4-4" />
            <path d="M5 18h14" />
        </svg>
    );
}

export default function Downloads({ documents = [], categories = [] }) {
    const { site } = usePage().props;
    const audienceShort = site?.audience_short ?? 'SMP/MTs';

    const groups = (categories.length > 0 ? categories : Object.keys(GROUP_META).map((key) => ({ key, label: GROUP_META[key].title })))
        .map((category) => ({
            ...category,
            ...(GROUP_META[category.key] ?? {}),
            items: documents.filter((doc) => doc.category === category.key),
        }))
        .filter((group) => group.items.length > 0);

    const total = documents.length;

    return (
        <GuestLayout title="Unduh Berkas">
            <Head title="Unduh Berkas" />

            <section className="page-head">
                <div className="container page-head__inner">
                    <ol className="crumbs">
                        <li>
                            <Link href="/">Beranda</Link>
                        </li>
                        <li aria-current="page">Unduh Berkas</li>
                    </ol>
                    <span className="eyebrow eyebrow--gold">Dokumen resmi</span>
                    <h1>Juknis &amp; kisi-kisi</h1>
                    <p>
                        {total > 0
                            ? `Semua berkas resmi panitia untuk peserta ${audienceShort} se-Karesidenan Kediri. Unduh versi terbaru sebelum menyusun karya atau menghubungi panitia.`
                            : 'Panitia belum mengunggah berkas unduhan. Silakan cek kembali setelah pengumuman resmi.'}
                    </p>
                </div>
            </section>

            <section className="section section--tight">
                <div className="container doc-section">
                    {groups.length === 0 && (
                        <div className="doc-empty">
                            <span className="eyebrow">Belum ada berkas</span>
                            <h2>Dokumen sedang disiapkan</h2>
                            <p>
                                Berkas juknis dan kisi-kisi akan tampil di halaman ini begitu diunggah panitia. Sementara
                                itu, ketentuan tiap cabang bisa dibaca di halaman lomba.
                            </p>
                            <Link href="/lomba" className="btn btn--dark">
                                Lihat cabang lomba
                            </Link>
                        </div>
                    )}

                    {groups.map((group) => (
                        <div className="doc-group" key={group.key}>
                            <div className="section-head doc-group__head">
                                <div>
                                    <span className="eyebrow">{group.items.length} berkas</span>
                                    <h2>{group.title}</h2>
                                    <p>{group.hint}</p>
                                </div>
                            </div>

                            <div className="doc-grid">
                                {group.items.map((doc) => (
                                    <article className="doc-card" key={doc.id}>
                                        <div className="doc-card__top">
                                            <span className="doc-card__icon">
                                                <FileGlyph />
                                            </span>
                                            <span className="doc-card__ext">{doc.extension}</span>
                                        </div>

                                        <h3 className="doc-card__title">{doc.title}</h3>

                                        {doc.description && <p className="doc-card__desc">{doc.description}</p>}

                                        <ul className="doc-card__meta">
                                            {doc.competition && <li>{doc.competition}</li>}
                                            <li>{doc.size_label}</li>
                                            {doc.updated_at && <li>Diperbarui {doc.updated_at}</li>}
                                        </ul>

                                        <a className="btn btn--gold doc-card__btn" href={doc.download_url}>
                                            <DownloadGlyph />
                                            Unduh berkas
                                        </a>
                                    </article>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </GuestLayout>
    );
}
