<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $title }} — {{ $event->event_name ?? 'FPM' }}</title>
    <style>
        :root {
            --green-950: #05231e;
            --green-900: #064b3d;
            --green-700: #0f6e58;
            --gold: #f3d95b;
            --gold-600: #b8912a;
            --cream: #f8f6ec;
            --cream-2: #f1eee1;
            --ink: #0d3029;
            --ink-2: #35473f;
            --ink-3: #5c6e67;
            --line: rgba(13, 48, 41, .16);
        }

        * { box-sizing: border-box; }

        body {
            margin: 0;
            background: #ece9dd;
            color: var(--ink);
            font-family: "Inter", "Segoe UI", system-ui, -apple-system, sans-serif;
            font-size: 10.5pt;
            line-height: 1.45;
        }

        .toolbar {
            position: sticky;
            top: 0;
            z-index: 10;
            background: var(--green-950);
            color: #fff;
        }

        .toolbar__in {
            max-width: 210mm;
            margin: 0 auto;
            padding: 10px 14px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
        }

        .toolbar__in strong { font-size: 11.5pt; }

        .toolbar button {
            border: 1px solid rgba(255, 255, 255, .28);
            background: transparent;
            color: #fff;
            font: inherit;
            font-size: 10pt;
            padding: 7px 14px;
            border-radius: 8px;
            cursor: pointer;
        }

        .toolbar button + button { margin-left: 8px; }

        .toolbar button.primary {
            background: var(--gold);
            border-color: var(--gold);
            color: var(--green-950);
            font-weight: 700;
        }

        .sheet {
            max-width: 210mm;
            margin: 18px auto 40px;
            padding: 13mm 14mm 12mm;
            background: #fff;
            box-shadow: 0 24px 60px -30px rgba(5, 35, 30, .45);
        }

        /* ---------- kop surat ---------- */
        .kop {
            display: grid;
            grid-template-columns: 20mm 1fr 20mm;
            align-items: center;
            gap: 5mm;
            padding-bottom: 3mm;
        }

        .kop__logo { height: 18mm; width: auto; display: block; object-fit: contain; }
        .kop__logo--fpm { justify-self: start; }
        .kop__logo--smk { justify-self: end; }

        .kop__text { text-align: center; }

        .kop__org {
            margin: 0;
            font-size: 8pt;
            letter-spacing: .22em;
            text-transform: uppercase;
            color: var(--green-700);
            font-weight: 700;
        }

        .kop__title {
            margin: 1.2mm 0 0;
            font-size: 14.5pt;
            line-height: 1.18;
            font-weight: 800;
            letter-spacing: .02em;
            text-transform: uppercase;
            color: var(--green-950);
        }

        .kop__sub {
            margin: 1mm 0 0;
            font-size: 9pt;
            letter-spacing: .06em;
            color: var(--ink-2);
        }

        .kop__addr {
            margin: 1.6mm 0 0;
            font-size: 7.8pt;
            color: var(--ink-3);
            line-height: 1.35;
        }

        .kop__rule {
            border-top: 2.5pt solid var(--green-900);
            border-bottom: .75pt solid var(--gold-600);
            height: 1.6mm;
            margin: 0 0 4mm;
        }

        /* ---------- kepala dokumen ---------- */
        .doc-head {
            display: flex;
            align-items: baseline;
            justify-content: space-between;
            gap: 8mm;
            padding: 0 0 2.5mm;
            border-bottom: .75pt solid var(--line);
            margin-bottom: 3mm;
        }

        .doc-head h1 {
            margin: 0;
            font-size: 13.5pt;
            letter-spacing: .01em;
            text-transform: uppercase;
            color: var(--green-950);
        }

        .doc-head > div:first-child { max-width: 62%; }

        .doc-head p {
            margin: 1.2mm 0 0;
            color: var(--ink-3);
            font-size: 9pt;
        }

        .doc-ref {
            flex: none;
            text-align: right;
            font-size: 8pt;
            color: var(--ink-3);
            line-height: 1.5;
        }

        .doc-ref__no { display: block; color: var(--ink-2); }

        .doc-ref__secret {
            display: inline-block;
            margin-top: 1mm;
            padding: .6mm 2.5mm;
            border: .75pt solid #9c2b2b;
            border-radius: 2px;
            color: #9c2b2b;
            font-size: 7pt;
            font-weight: 700;
            letter-spacing: .14em;
            text-transform: uppercase;
        }

        .doc-ref b {
            display: block;
            font-size: 9pt;
            color: var(--green-900);
            letter-spacing: .04em;
        }

        .meta {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(38mm, 1fr));
            gap: 2mm 6mm;
            margin: 0 0 4mm;
            padding: 3mm 4mm;
            list-style: none;
            background: var(--cream);
            border-left: 2.5pt solid var(--green-900);
            font-size: 8.8pt;
            color: var(--ink-2);
        }

        .meta li { margin: 0; }
        .meta span { display: block; font-size: 7.2pt; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-3); }
        .meta b { color: var(--ink); font-size: 9.2pt; }

        /* ---------- tabel ---------- */
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 1mm;
        }

        thead th {
            padding: 2.2mm 2mm;
            text-align: left;
            font-size: 7.6pt;
            letter-spacing: .09em;
            text-transform: uppercase;
            color: var(--green-900);
            background: var(--cream-2);
            border-top: .75pt solid var(--line);
            border-bottom: .75pt solid var(--line);
            font-weight: 700;
        }

        tbody td {
            padding: 2mm;
            border-bottom: .5pt solid var(--line);
            vertical-align: top;
        }

        tbody tr:nth-child(even) td { background: #fcfbf5; }

        td.num, th.num { text-align: right; width: 1%; white-space: nowrap; }
        td.center, th.center { text-align: center; }
        td.mono {
            font-family: "SFMono-Regular", ui-monospace, "Courier New", monospace;
            font-size: 9.6pt;
            letter-spacing: .04em;
        }

        .muted { color: var(--ink-3); }
        .strong { font-weight: 700; }
        .empty {
            padding: 6mm;
            text-align: center;
            color: var(--ink-3);
            background: var(--cream);
            font-size: 10pt;
        }

        .group-title {
            display: flex;
            align-items: baseline;
            justify-content: space-between;
            gap: 4mm;
            margin: 5mm 0 2mm;
            padding-bottom: 1.2mm;
            border-bottom: 1pt solid var(--green-900);
        }

        .group-title h3 {
            margin: 0;
            font-size: 10.5pt;
            text-transform: uppercase;
            letter-spacing: .04em;
            color: var(--green-900);
        }

        .group-title span { font-size: 8pt; color: var(--ink-3); }

        .note {
            margin: 3mm 0 0;
            font-size: 8pt;
            color: var(--ink-3);
        }

        /* ---------- kaki dokumen ---------- */
        .foot {
            margin-top: 6mm;
            padding-top: 3mm;
            border-top: .75pt solid var(--line);
            display: flex;
            align-items: flex-end;
            justify-content: space-between;
            gap: 10mm;
            font-size: 8pt;
            color: var(--ink-3);
        }

        .foot__notes p { margin: 0 0 1mm; }
        .foot__notes b { color: var(--ink-2); }

        .sign {
            text-align: center;
            color: var(--ink-2);
            font-size: 9pt;
            min-width: 62mm;
        }

        .sign .place { display: block; margin-bottom: 1mm; }
        .sign .space { height: 15mm; }
        .sign strong { display: block; color: var(--ink); }

        .sign .name {
            display: inline-block;
            min-width: 52mm;
            padding-top: 1mm;
            border-top: .75pt dotted var(--ink-3);
        }

        @page {
            size: A4;
            margin: 11mm 10mm;
        }

        @media print {
            body { background: #fff; font-size: 9.5pt; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .no-print { display: none !important; }
            .sheet {
                max-width: none;
                margin: 0;
                padding: 0;
                box-shadow: none;
            }
            thead { display: table-header-group; }
            tr { break-inside: avoid; }
            .group-title { break-after: avoid; }
            .foot { break-inside: avoid; }
        }
    </style>
</head>
<body>
    <div class="toolbar no-print">
        <div class="toolbar__in">
            <strong>{{ $title }}</strong>
            <div>
                <button type="button" class="primary" onclick="window.print()">Cetak / Simpan PDF</button>
                <button type="button" onclick="window.close()">Tutup</button>
            </div>
        </div>
    </div>

    <main class="sheet">
        <header class="kop">
            <img class="kop__logo kop__logo--fpm" src="{{ asset('branding/print/logo-fpm.png') }}" alt="Lambang Festival Pelajar Muslim">
            <div class="kop__text">
                <p class="kop__org">Panitia Festival Pelajar Muslim XII</p>
                <p class="kop__title">SMKS Islam 1 Kota Blitar</p>
                <p class="kop__addr">
                    Jl. Musi No. 6, Kepanjenkidul, Kota Blitar 66117, Jawa Timur<br>
                    fpm.smkislam1blitar.sch.id &middot; WhatsApp 0856-0858-9057
                </p>
            </div>
            <img class="kop__logo kop__logo--smk" src="{{ asset('branding/print/smk-islam-1-kota-blitar.png') }}" alt="Lambang SMKS Islam 1 Kota Blitar">
        </header>

        <div class="kop__rule"></div>

        <section class="doc-head">
            <div>
                <h1>{{ $title }}</h1>
                @isset($subtitle)
                    <p>{{ $subtitle }}</p>
                @endisset
            </div>
            <div class="doc-ref">
                <b>{{ $docTitle ?? $title }}</b>
                @isset($docNumber)<span class="doc-ref__no">No. {{ $docNumber }}</span>@endisset
                {{ $event->event_name ?? 'FPM' }} {{ $event->year }}<br>
                Salinan panitia · {{ $printedAt->translatedFormat('d F Y') }}
                @isset($confidential)<span class="doc-ref__secret">Rahasia</span>@endisset
            </div>
        </section>

        @isset($meta)
            <ul class="meta">
                @foreach ($meta as $label => $value)
                    <li>
                        <span>{{ $label }}</span>
                        <b>{{ $value }}</b>
                    </li>
                @endforeach
            </ul>
        @endisset

        @yield('content')

        <footer class="foot">
            <div class="foot__notes">
                <p><b>Dicetak:</b> {{ $printedAt->translatedFormat('d F Y, H:i') }} WIB</p>
                <p>Dokumen internal panitia {{ $event->event_name ?? 'FPM' }} {{ $event->year }}. Tidak untuk disebarkan tanpa izin.</p>
            </div>
            <div class="sign">
                <span class="place">Blitar, {{ $printedAt->translatedFormat('d F Y') }}</span>
                <strong>Ketua Panitia</strong>
                <div class="space"></div>
                <span class="name">(......................................)</span>
            </div>
        </footer>
    </main>

    <script>
        if (new URLSearchParams(window.location.search).has('auto')) {
            window.addEventListener('load', () => window.print());
        }
    </script>
</body>
</html>
