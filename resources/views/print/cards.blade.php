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
            --line: rgba(13, 48, 41, .18);
        }

        * { box-sizing: border-box; }

        body {
            margin: 0;
            background: #e9e6d9;
            color: var(--ink);
            font-family: "Inter", "Segoe UI", system-ui, -apple-system, sans-serif;
            font-size: 10pt;
            line-height: 1.35;
        }

        .toolbar {
            position: sticky;
            top: 0;
            z-index: 20;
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

        .toolbar a.btn-link {
            border: 1px solid rgba(255, 255, 255, .28);
            color: #fff;
            text-decoration: none;
            font-size: 10pt;
            padding: 7px 14px;
            border-radius: 8px;
            display: inline-block;
        }

        .toolbar button.primary {
            background: var(--gold);
            border-color: var(--gold);
            color: var(--green-950);
            font-weight: 700;
        }

        /* ---------- lembar A4 ---------- */
        .sheet {
            width: 210mm;
            min-height: 297mm;
            margin: 16px auto;
            padding: 8mm 8mm 6mm;
            background: #fff;
            box-shadow: 0 24px 60px -30px rgba(5, 35, 30, .45);
            display: flex;
            flex-direction: column;
        }

        .sheet + .sheet { margin-top: 10mm; }

        .sheet__head {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 6mm;
            padding-bottom: 2.5mm;
            margin-bottom: 3.5mm;
            border-bottom: 1.5pt solid var(--green-900);
        }

        .sheet__brand {
            display: flex;
            align-items: center;
            gap: 3mm;
        }

        .sheet__brand img { height: 11mm; width: auto; display: block; }

        .sheet__brand p { margin: 0; line-height: 1.25; }

        .sheet__brand .org {
            font-size: 7pt;
            letter-spacing: .18em;
            text-transform: uppercase;
            color: var(--green-700);
            font-weight: 700;
        }

        .sheet__brand .name {
            font-size: 9.5pt;
            font-weight: 800;
            text-transform: uppercase;
            color: var(--green-950);
            letter-spacing: .02em;
        }

        .sheet__meta {
            text-align: right;
            font-size: 7pt;
            color: var(--ink-3);
            line-height: 1.45;
        }

        .sheet__meta b {
            display: block;
            font-size: 7.6pt;
            color: var(--green-900);
            letter-spacing: .08em;
            text-transform: uppercase;
        }

        .sheet__grid {
            flex: 1;
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            grid-template-rows: repeat(4, 1fr);
            gap: 3mm;
        }

        .sheet__foot {
            margin-top: 3mm;
            padding-top: 1.5mm;
            border-top: .5pt solid var(--line);
            display: flex;
            justify-content: space-between;
            gap: 6mm;
            font-size: 7pt;
            color: var(--ink-3);
        }

        /* ---------- kartu ---------- */
        .card {
            position: relative;
            display: flex;
            flex-direction: column;
            min-height: 0;
            background: var(--cream);
            border: .5pt dashed rgba(13, 48, 41, .42);
            border-radius: 3mm;
            overflow: hidden;
        }

        .card__top {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 2mm;
            padding: 2mm 3mm;
            background: var(--green-950);
            color: #fff;
        }

        .card__top img { height: 7mm; width: auto; display: block; }

        .card__top .brand {
            display: flex;
            align-items: center;
            gap: 2mm;
        }

        .card__top .brand span {
            display: block;
            font-size: 6.4pt;
            letter-spacing: .12em;
            text-transform: uppercase;
            color: rgba(255, 255, 255, .72);
            line-height: 1.2;
        }

        .card__top .brand b {
            display: block;
            font-size: 8pt;
            color: var(--gold);
            letter-spacing: .04em;
            line-height: 1.15;
        }

        .card__top .tag {
            font-size: 6.2pt;
            letter-spacing: .16em;
            text-transform: uppercase;
            font-weight: 700;
            color: rgba(255, 255, 255, .8);
            text-align: right;
            line-height: 1.3;
        }

        .card__body {
            flex: 1;
            display: flex;
            flex-direction: column;
            gap: 1.6mm;
            padding: 2.4mm 3mm 0;
            min-height: 0;
        }

        .card__who {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            gap: 2mm;
        }

        .card__who b {
            display: block;
            font-size: 8.6pt;
            line-height: 1.2;
            text-transform: uppercase;
            letter-spacing: .01em;
            color: var(--ink);
        }

        .card__who span {
            display: block;
            font-size: 6.6pt;
            color: var(--ink-3);
            margin-top: .4mm;
        }

        .card__no {
            flex: none;
            font-size: 6.4pt;
            font-weight: 700;
            letter-spacing: .1em;
            color: var(--green-900);
            padding: .6mm 1.6mm;
            border: .5pt solid var(--green-900);
            border-radius: 2mm;
            white-space: nowrap;
        }

        .card__cred {
            border-top: .5pt solid var(--line);
            border-bottom: .5pt solid var(--line);
            padding: 1.4mm 0;
            display: grid;
            gap: .8mm;
        }

        .card__row {
            display: flex;
            align-items: baseline;
            gap: 2mm;
        }

        .card__row label {
            flex: none;
            width: 17mm;
            font-size: 6.2pt;
            letter-spacing: .1em;
            text-transform: uppercase;
            color: var(--ink-3);
            font-weight: 700;
        }

        .card__row code {
            font-family: "SFMono-Regular", ui-monospace, "Courier New", monospace;
            font-size: 10pt;
            font-weight: 700;
            letter-spacing: .06em;
            color: var(--green-950);
        }

        .card__row--pw code {
            font-size: 12pt;
            letter-spacing: .1em;
            color: #7a1f1f;
            background: rgba(243, 217, 91, .32);
            padding: .2mm 1.6mm;
            border-radius: 1.2mm;
        }

        .card__hint {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 2mm;
            font-size: 6.4pt;
            color: var(--ink-2);
            white-space: nowrap;
        }

        .card__hint b { color: var(--green-900); }

        .card__foot {
            margin-top: auto;
            padding: 1.4mm 3mm 2mm;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 2mm;
            background: rgba(241, 238, 225, .8);
            border-top: .5pt solid var(--line);
            font-size: 6pt;
            letter-spacing: .02em;
            color: var(--ink-3);
        }

        .card__foot b { color: #7a1f1f; letter-spacing: .08em; text-transform: uppercase; }

        @page {
            size: A4;
            margin: 0;
        }

        @media print {
            body { background: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .no-print { display: none !important; }
            .sheet {
                width: auto;
                min-height: 0;
                height: 297mm;
                margin: 0;
                box-shadow: none;
                padding: 8mm 8mm 6mm;
                break-after: page;
                page-break-after: always;
            }
            .sheet:last-child { break-after: auto; page-break-after: auto; }
            .card { break-inside: avoid; }
        }
    </style>
</head>
<body>
    <div class="toolbar no-print">
        <div class="toolbar__in">
            <strong>{{ $title }}{{ $total ? ' · '.$total.' kartu' : '' }}</strong>
            <div>
                @isset($downloadUrl)
                    <a class="btn-link" href="{{ $downloadUrl }}">Unduh PDF</a>
                @endisset
                <button type="button" class="primary" onclick="window.print()">Cetak / Simpan PDF</button>
                @isset($backUrl)
                    <a class="btn-link" href="{{ $backUrl }}">Kembali</a>
                @else
                    <button type="button" onclick="window.close()">Tutup</button>
                @endisset
            </div>
        </div>
    </div>

    @if ($total === 0)
        <main class="sheet">
            <p style="margin:8mm 0;text-align:center;color:var(--ink-3)">
                Belum ada akun CBT pada cabang ini. Buat akun CBT lebih dulu di halaman peserta lomba.
            </p>
        </main>
    @else
        @foreach ($pages as $pageIndex => $cards)
            <main class="sheet">
                <header class="sheet__head">
                    <div class="sheet__brand">
                        <img src="{{ asset('branding/print/logo-fpm.png') }}" alt="Festival Pelajar Muslim">
                        <p>
                            <span class="org">Panitia Festival Pelajar Muslim XII</span>
                            <span class="name">SMKS Islam 1 Kota Blitar</span>
                        </p>
                    </div>
                    <div class="sheet__meta">
                        <b>{{ $docTitle }}</b>
                        No. {{ $docNumber }}<br>
                        {{ $competition->name }} · lembar {{ $pageIndex + 1 }} dari {{ $pages->count() }}
                    </div>
                </header>

                <div class="sheet__grid">
                    @foreach ($cards as $card)
                        <article class="card">
                            <div class="card__top">
                                <div class="brand">
                                    <img src="{{ asset('branding/print/logo-fpm-light.png') }}" alt="">
                                    <span>
                                        <b>FPM {{ $event->year }}</b>
                                        <span>Kartu Akun CBT</span>
                                    </span>
                                </div>
                                <div class="tag">Portal ujian<br>/olimpiade</div>
                            </div>

                            <div class="card__body">
                                <div class="card__who">
                                    <div>
                                        <b>{{ $card['name'] }}</b>
                                        <span>{{ $card['school'] ?? '—' }}@if (! empty($card['nisn'])) · NISN {{ $card['nisn'] }}@endif</span>
                                    </div>
                                    <span class="card__no">#{{ str_pad((string) $card['no'], 3, '0', STR_PAD_LEFT) }}</span>
                                </div>

                                <div class="card__cred">
                                    <div class="card__row">
                                        <label>Username</label>
                                        <code>{{ $card['username'] }}</code>
                                    </div>
                                    <div class="card__row card__row--pw">
                                        <label>Password</label>
                                        <code>{{ $card['password'] }}</code>
                                    </div>
                                </div>

                                <div class="card__hint">
                                    <span>Masuk: <b>fpm.smkislam1blitar.sch.id/olimpiade</b></span>
                                    <span>Bantuan WA <b>0856-0858-9057</b></span>
                                </div>
                            </div>

                            <div class="card__foot">
                                <span><b>Rahasia</b> · jangan bagikan password</span>
                                <span>{{ $competition->name }}</span>
                            </div>
                        </article>
                    @endforeach
                </div>

                <footer class="sheet__foot">
                    <span>Dicetak {{ $printedAt->translatedFormat('d F Y, H:i') }} WIB · dokumen internal panitia {{ $event->event_name }} {{ $event->year }}</span>
                    <span>Potong mengikuti garis putus-putus · 8 kartu per lembar</span>
                </footer>
            </main>
        @endforeach
    @endif

    <script>
        if (new URLSearchParams(window.location.search).has('auto')) {
            window.addEventListener('load', () => window.print());
        }
    </script>
</body>
</html>
