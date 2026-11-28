<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex,nofollow">
    <title>Mode uji coba ujian — CBT Olimpiade</title>
    <link rel="icon" href="{{ asset('favicon.ico') }}">
    <style>
        :root{
            --green-950:#05231e;
            --green-900:#064b3d;
            --green-700:#0f6b56;
            --gold:#f3d95b;
            --cream:#f8f6ec;
            --ink:#12211d;
            --line:#e2ded0;
            --muted:#6b7a74;
        }
        *{box-sizing:border-box;}
        body{
            margin:0;
            padding:32px 20px 56px;
            background:var(--cream);
            color:var(--ink);
            font-family:'Inter',ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;
            line-height:1.6;
        }
        .wrap{max-width:720px;margin:0 auto;}
        .top{display:flex;align-items:center;gap:14px;margin-bottom:26px;}
        .top img{height:46px;width:auto;}
        .top small{display:block;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);}
        .top strong{font-size:15px;color:var(--green-950);}
        .card{
            background:#fff;
            border:1px solid var(--line);
            border-radius:24px;
            padding:28px;
            box-shadow:0 18px 40px -32px rgba(5,35,30,.5);
        }
        .tag{
            display:inline-flex;align-items:center;gap:8px;
            padding:6px 12px;border-radius:999px;
            background:rgba(243,217,91,.28);
            color:#6c5410;
            font-size:11.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;
        }
        h1{font-size:26px;line-height:1.25;margin:16px 0 8px;letter-spacing:-.02em;color:var(--green-950);}
        p.lead{margin:0 0 22px;color:var(--muted);font-size:14.5px;}
        label{display:block;font-size:12.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--green-900);margin-bottom:16px;}
        input,select{
            display:block;width:100%;margin-top:7px;
            padding:12px 14px;
            font:inherit;font-size:15px;color:var(--ink);
            background:#fdfcf7;
            border:1px solid var(--line);border-radius:14px;
        }
        input:focus,select:focus{outline:none;border-color:var(--green-700);box-shadow:0 0 0 3px rgba(15,107,86,.12);}
        .grid{display:grid;gap:16px;grid-template-columns:1fr 1fr;}
        @media (max-width:560px){.grid{grid-template-columns:1fr;}}
        button{
            margin-top:8px;width:100%;
            padding:14px 18px;
            font:inherit;font-size:15px;font-weight:700;
            color:#fff;background:var(--green-900);
            border:0;border-radius:14px;cursor:pointer;
        }
        button:hover{background:var(--green-950);}
        .meta{margin-top:18px;font-size:13px;color:var(--muted);}
        .meta b{color:var(--green-900);}
        .err{
            margin:0 0 18px;padding:12px 14px;
            border-radius:12px;border:1px solid #f3c9c1;background:#fdf1ee;color:#8a2b1c;font-size:13.5px;
        }
        .note{
            margin-top:22px;padding:16px 18px;
            border-radius:16px;border:1px dashed #d8d3c2;background:#fbfaf3;
            font-size:13px;color:#5d6b66;
        }
        .foot{margin-top:26px;text-align:center;font-size:12.5px;color:var(--muted);}
        .foot a{color:var(--green-900);}
    </style>
</head>
<body>
<div class="wrap">
    <div class="top">
        <img src="{{ asset('branding/logo-mark.png') }}" alt="Festival Pelajar Muslim">
        <span>
            <small>CBT Olimpiade</small>
            <strong>{{ $eventName ?? 'Festival Pelajar Muslim' }} {{ $eventYear ?? '' }}</strong>
        </span>
    </div>

    <div class="card">
        <span class="tag">Mode uji developer</span>
        <h1>Coba ujian tanpa akun peserta</h1>
        <p class="lead">Halaman ini hanya untuk pengujian. Attempt yang dibuat tidak masuk peringkat dan tidak terhubung ke pendaftaran sekolah.</p>

        @if ($errors->any())
            <p class="err">{{ $errors->first() }}</p>
        @endif

        @if ($rounds->isEmpty())
            <p class="err">Belum ada babak aktif yang punya soal. Aktifkan mapel dan isi bank soal dulu.</p>
        @else
            <form method="POST" action="{{ route('cbt.guest.start') }}">
                @csrf
                <label>
                    Babak
                    <select name="round_id" required>
                        @foreach ($rounds as $round)
                            <option value="{{ $round['id'] }}" @selected(old('round_id') == $round['id'])>
                                {{ $round['label'] }} — {{ $round['questions'] }} soal · {{ $round['duration'] }} menit
                            </option>
                        @endforeach
                    </select>
                </label>

                <div class="grid">
                    <label>
                        Nama penguji
                        <input type="text" name="name" value="{{ old('name') }}" placeholder="Nama tester" required maxlength="80">
                    </label>
                    <label>
                        Asal / keterangan
                        <input type="text" name="school" value="{{ old('school') }}" placeholder="Developer / panitia" maxlength="120">
                    </label>
                </div>

                <button type="submit">Mulai uji coba</button>
            </form>
        @endif

        <div class="note">
            Attempt uji memakai soal dan durasi asli babak yang dipilih, termasuk pengacakan soal dan opsi,
            penyimpanan jawaban otomatis, serta pembahasan setelah dikumpulkan.
        </div>
    </div>

    <p class="foot"><a href="{{ route('cbt.landing') }}">← Kembali ke portal ujian</a></p>
</div>
</body>
</html>
