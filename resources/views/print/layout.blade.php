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
            --gold-600: #e2c33f;
            --cream: #f8f6ec;
            --cream-2: #f1eee1;
            --ink: #0d3029;
            --ink-2: #3b4f48;
            --ink-3: #5c6e67;
            --line: rgba(13, 48, 41, .14);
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

        .toolbar__in strong {
            font-size: 11.5pt;
            letter-spacing: .01em;
        }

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
            padding: 16mm 14mm 14mm;
            background: #fff;
            box-shadow: 0 24px 60px -30px rgba(5, 35, 30, .45);
        }

        .kop {
            display: flex;
            align-items: center;
            gap: 12px;
            padding-bottom: 10px;
            border-bottom: 2px solid var(--green-900);
        }

        .kop img {
            width: 44px;
            height: auto;
            flex: none;
        }

        .kop__text { flex: 1; }

        .kop__kicker {
            margin: 0;
            font-size: 8pt;
            letter-spacing: .16em;
            text-transform: uppercase;
            color: var(--gold-600);
            font-weight: 700;
        }

        .kop__title {
            margin: 2px 0 0;
            font-size: 13pt;
            font-weight: 800;
            color: var(--green-900);
            letter-spacing: -.01em;
        }

        .kop__sub {
            margin: 3px 0 0;
            font-size: 8.5pt;
            color: var(--ink-3);
        }

        .kop__doc {
            flex: none;
            text-align: right;
            font-size: 8pt;
            color: var(--ink-3);
        }

        .kop__doc span {
            display: block;
            letter-spacing: .12em;
            text-transform: uppercase;
            font-size: 7.5pt;
        }

        .kop__doc strong {
            display: block;
            margin-top: 2px;
            color: var(--green-900);
            font-size: 9.5pt;
        }

        .doc-head { padding: 14px 0 10px; }

        .doc-head h2 {
            margin: 0;
            font-size: 15pt;
            letter-spacing: -.015em;
        }

        .doc-head p {
            margin: 4px 0 0;
            color: var(--ink-3);
            font-size: 9.5pt;
        }

        .meta {
            display: flex;
            flex-wrap: wrap;
            gap: 6px 22px;
            margin: 10px 0 0;
            padding: 8px 12px;
            list-style: none;
            background: var(--cream);
            border-radius: 10px;
            font-size: 9pt;
            color: var(--ink-2);
        }

        .meta b { color: var(--ink); }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 4px;
        }

        thead th {
            padding: 7px 8px;
            text-align: left;
            font-size: 8pt;
            letter-spacing: .09em;
            text-transform: uppercase;
            color: var(--green-900);
            background: var(--cream-2);
            border-bottom: 1px solid var(--line);
            font-weight: 700;
        }

        tbody td {
            padding: 7px 8px;
            border-bottom: 1px solid var(--line);
            vertical-align: top;
        }

        tbody tr:nth-child(even) td { background: #fcfbf5; }

        td.num, th.num { text-align: right; width: 1%; white-space: nowrap; }
        td.center, th.center { text-align: center; }
        td.mono {
            font-family: "SFMono-Regular", ui-monospace, "Courier New", monospace;
            font-size: 10pt;
            letter-spacing: .02em;
        }

        .muted { color: var(--ink-3); }
        .strong { font-weight: 700; }
        .empty {
            padding: 18px;
            text-align: center;
            color: var(--ink-3);
            background: var(--cream);
            border-radius: 10px;
            font-size: 10pt;
        }

        .group-title {
            display: flex;
            align-items: baseline;
            justify-content: space-between;
            gap: 10px;
            margin: 18px 0 6px;
            padding-bottom: 5px;
            border-bottom: 1.5px solid var(--green-900);
        }

        .group-title h3 {
            margin: 0;
            font-size: 11pt;
            color: var(--green-900);
        }

        .group-title span {
            font-size: 8.5pt;
            color: var(--ink-3);
        }

        .note {
            margin: 10px 0 0;
            font-size: 8.5pt;
            color: var(--ink-3);
        }

        .foot {
            margin-top: 22px;
            padding-top: 10px;
            border-top: 1px solid var(--line);
            display: flex;
            align-items: flex-end;
            justify-content: space-between;
            gap: 20px;
            font-size: 8.5pt;
            color: var(--ink-3);
        }

        .sign {
            text-align: center;
            color: var(--ink-2);
            font-size: 9pt;
            min-width: 62mm;
        }

        .sign strong { display: block; color: var(--ink); }

        .sign .space { height: 16mm; }

        .sign .name {
            display: inline-block;
            min-width: 55mm;
            padding-top: 3px;
            border-top: 1px dotted var(--ink-3);
        }

        @page {
            size: A4;
            margin: 12mm 10mm;
        }

        @media print {
            body { background: #fff; font-size: 9.5pt; }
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
            <img src="{{ asset('branding/logo-mark.png') }}" alt="Lambang FPM">
            <div class="kop__text">
                <p class="kop__kicker">Festival Pendidikan Madrasah XII</p>
                <p class="kop__title">{{ $event->event_name ?? 'Festival Pendidikan Madrasah' }} {{ $event->year }}</p>
                <p class="kop__sub">Panitia Pusat — SMK Islam 1 Blitar</p>
            </div>
            <div class="kop__doc">
                <span>Dokumen</span>
                <strong>{{ $docTitle ?? $title }}</strong>
            </div>
        </header>

        <section class="doc-head">
            <h2>{{ $title }}</h2>
            @isset($subtitle)
                <p>{{ $subtitle }}</p>
            @endisset
            @isset($meta)
                <ul class="meta">
                    @foreach ($meta as $label => $value)
                        <li>{{ $label }}: <b>{{ $value }}</b></li>
                    @endforeach
                </ul>
            @endisset
        </section>

        @yield('content')

        <footer class="foot">
            <p>Dicetak {{ $printedAt->translatedFormat('d F Y, H:i') }} WIB · Dokumen internal panitia</p>
            <div class="sign">
                <strong>Panitia {{ $event->event_name ?? 'FPM' }} {{ $event->year }}</strong>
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
