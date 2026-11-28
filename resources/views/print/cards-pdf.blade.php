@php
    $fpm = 'data:image/png;base64,'.base64_encode(file_get_contents(public_path('branding/print/logo-fpm.png')));
    $fpmLight = 'data:image/png;base64,'.base64_encode(file_get_contents(public_path('branding/print/logo-fpm-light.png')));
    $smk = 'data:image/png;base64,'.base64_encode(file_get_contents(public_path('branding/print/smk-islam-1-kota-blitar.png')));
    $cream = '#f8f6ec';
    $green = '#05231e';
    $greenSoft = '#064b3d';
    $gold = '#f3d95b';
    $ink = '#0d3029';
    $muted = '#5c6e67';
    $line = '#cfcab4';
@endphp
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Kartu Akun CBT — {{ $competition->name }}</title>
    <style>
        @page { margin: 8mm 8mm 6mm; }

        body {
            margin: 0;
            font-family: "DejaVu Sans", sans-serif;
            font-size: 8pt;
            color: {{ $ink }};
        }

        .head { width: 100%; border-collapse: collapse; border-bottom: 1.4pt solid {{ $greenSoft }}; margin-bottom: 3mm; }
        .head td { padding: 0 0 2.2mm; vertical-align: middle; }
        .head .org { font-size: 6.4pt; letter-spacing: 1.4pt; text-transform: uppercase; color: {{ $greenSoft }}; font-weight: bold; }
        .head .name { font-size: 9.4pt; font-weight: bold; text-transform: uppercase; color: {{ $green }}; }
        .head .meta { text-align: right; font-size: 6.2pt; color: {{ $muted }}; line-height: 1.5; }
        .head .meta b { display: block; font-size: 7pt; color: {{ $greenSoft }}; letter-spacing: .8pt; text-transform: uppercase; }

        .grid { width: 100%; border-collapse: separate; border-spacing: 3mm; margin: 0 -3mm; }
        .grid td.cell { width: 50%; padding: 0; vertical-align: top; }

        .card { border: 0.5pt solid #b9c3b4; background: {{ $cream }}; }
        .card .bar { background: {{ $green }}; padding: 2mm 2.4mm 2.2mm; }
        .card .bar table { width: 100%; border-collapse: collapse; }
        .card .bar td { padding: 0; vertical-align: middle; color: #fff; }
        .card .bar .ev { font-size: 7.6pt; font-weight: bold; color: {{ $gold }}; letter-spacing: .4pt; }
        .card .bar .lbl { font-size: 5.8pt; color: #cfe0d9; letter-spacing: 1pt; text-transform: uppercase; }
        .card .bar .tag { text-align: right; font-size: 5.8pt; letter-spacing: 1.2pt; text-transform: uppercase; color: #cfe0d9; }

        .card .body { padding: 2.2mm 2.4mm 1mm; }
        .card .who { font-size: 8.2pt; font-weight: bold; text-transform: uppercase; line-height: 1.2; }
        .card .sub { font-size: 6.2pt; color: {{ $muted }}; margin-top: .6mm; }

        .card .cred { margin-top: 1.6mm; border-top: .5pt solid {{ $line }}; border-bottom: .5pt solid {{ $line }}; padding: 1.2mm 0; }
        .card .cred table { width: 100%; border-collapse: collapse; }
        .card .cred td { padding: .5mm 0 .7mm; vertical-align: middle; }
        .card .cred .lbl { width: 16mm; font-size: 5.8pt; letter-spacing: .8pt; text-transform: uppercase; color: {{ $muted }}; font-weight: bold; }
        .card .cred .val { font-family: "DejaVu Sans Mono", monospace; font-size: 9pt; font-weight: bold; color: {{ $green }}; }
        .card .cred .val-pw { font-family: "DejaVu Sans Mono", monospace; font-size: 10.5pt; font-weight: bold; color: #7a1f1f; background: #f6e9a8; }

        .card .hint { font-size: 5.6pt; line-height: 1.35; color: #35473f; margin-top: 1.2mm; }
        .card .hint b { color: {{ $greenSoft }}; }

        .card .foot { margin-top: 1mm; background: #f1eee1; border-top: .5pt solid {{ $line }}; padding: 1.2mm 2.4mm; }
        .card .foot table { width: 100%; border-collapse: collapse; }
        .card .foot td { padding: 0; font-size: 5.6pt; color: {{ $muted }}; }
        .card .foot .secret { color: #7a1f1f; font-weight: bold; letter-spacing: .6pt; text-transform: uppercase; }

        .sheet-foot { width: 100%; border-collapse: collapse; margin-top: 3mm; border-top: .5pt solid {{ $line }}; }
        .sheet-foot td { padding: 1.4mm 0 0; font-size: 6pt; color: {{ $muted }}; }
        .sheet-foot .r { text-align: right; }

        .page-break { page-break-after: always; }
    </style>
</head>
<body>
    @forelse ($pages as $pageIndex => $cards)
        <div class="{{ $loop->last ? '' : 'page-break' }}">
            <table class="head">
                <tr>
                    <td style="width:14mm;"><img src="{{ $fpm }}" style="height:11mm;"></td>
                    <td>
                        <span class="org">Panitia Festival Pelajar Muslim XII</span><br>
                        <span class="name">SMKS Islam 1 Kota Blitar</span>
                    </td>
                    <td class="meta">
                        <b>Kartu Akun CBT</b>
                        {{ $competition->name }}<br>
                        {{ $school?->school_name ?? 'Peserta' }}<br>
                        Lembar {{ $pageIndex + 1 }} dari {{ $pages->count() }}
                    </td>
                </tr>
            </table>

            <table class="grid">
                @foreach ($cards->chunk(2) as $pair)
                    <tr>
                        @foreach ($pair as $card)
                            <td class="cell">
                                <div class="card">
                                    <div class="bar">
                                        <table>
                                            <tr>
                                                <td style="width:9mm;"><img src="{{ $fpmLight }}" style="height:6.4mm;"></td>
                                                <td>
                                                    <span class="ev">FPM {{ $event?->year }}</span><br>
                                                    <span class="lbl">Kartu Akun CBT</span>
                                                </td>
                                                <td class="tag">Portal ujian<br>/olimpiade</td>
                                            </tr>
                                        </table>
                                    </div>
                                    <div class="body">
                                        <div class="who">{{ $card['name'] }}</div>
                                        <div class="sub">{{ $card['school'] ?? '—' }}@if (! empty($card['nisn'])) &middot; NISN {{ $card['nisn'] }}@endif &middot; No. {{ str_pad((string) $card['no'], 3, '0', STR_PAD_LEFT) }}</div>
                                        <div class="cred">
                                            <table>
                                                <tr>
                                                    <td class="lbl">Username</td>
                                                    <td class="val">{{ $card['username'] }}</td>
                                                </tr>
                                                <tr>
                                                    <td class="lbl">Password</td>
                                                    <td class="val val-pw">{{ $card['password'] }}</td>
                                                </tr>
                                            </table>
                                        </div>
                                        <div class="hint">Masuk: <b>fpm.smkislam1blitar.sch.id/olimpiade</b><br>Bantuan WA <b>0856-858-9057</b></div>
                                    </div>
                                    <div class="foot">
                                        <table>
                                            <tr>
                                                <td class="secret">Rahasia &middot; jangan bagikan password</td>
                                                <td style="text-align:right;">{{ $competition->name }}</td>
                                            </tr>
                                        </table>
                                    </div>
                                </div>
                            </td>
                        @endforeach
                        @if ($pair->count() === 1)
                            <td class="cell"></td>
                        @endif
                    </tr>
                @endforeach
            </table>

            <table class="sheet-foot">
                <tr>
                    <td>Dicetak {{ $printedAt->translatedFormat('d F Y, H:i') }} WIB &middot; dokumen internal panitia {{ $event?->event_name }} {{ $event?->year }}</td>
                    <td class="r">Potong mengikuti garis tepi kartu &middot; 8 kartu per lembar</td>
                </tr>
            </table>
        </div>
    @empty
        <p style="text-align:center;color:{{ $muted }};margin-top:20mm;">
            Belum ada akun CBT untuk pendaftaran ini.
        </p>
    @endforelse
</body>
</html>
