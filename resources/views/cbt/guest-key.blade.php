<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex,nofollow">
    <title>Kunci mode uji — CBT Olimpiade</title>
    <style>
        :root{--green-950:#05231e;--green-900:#064b3d;--cream:#f8f6ec;--ink:#12211d;--line:#e2ded0;--muted:#6b7a74;}
        *{box-sizing:border-box;}
        body{margin:0;min-height:100vh;display:grid;place-items:center;padding:28px 20px;background:var(--cream);color:var(--ink);font-family:'Inter',ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;}
        .card{width:100%;max-width:400px;background:#fff;border:1px solid var(--line);border-radius:22px;padding:28px;box-shadow:0 18px 40px -32px rgba(5,35,30,.45);}
        img{height:42px;width:auto;margin-bottom:18px;}
        h1{font-size:20px;margin:0 0 6px;color:var(--green-950);letter-spacing:-.01em;}
        p{margin:0 0 18px;color:var(--muted);font-size:13.5px;line-height:1.6;}
        label{display:block;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--green-900);}
        input{display:block;width:100%;margin:7px 0 14px;padding:12px 14px;font:inherit;font-size:15px;background:#fdfcf7;border:1px solid var(--line);border-radius:12px;}
        input:focus{outline:none;border-color:var(--green-900);box-shadow:0 0 0 3px rgba(15,107,86,.12);}
        button{width:100%;padding:13px 16px;font:inherit;font-size:14.5px;font-weight:700;color:#fff;background:var(--green-900);border:0;border-radius:12px;cursor:pointer;}
        button:hover{background:var(--green-950);}
        .err{margin:0 0 14px;padding:10px 12px;border-radius:10px;border:1px solid #f3c9c1;background:#fdf1ee;color:#8a2b1c;font-size:13px;}
        .back{display:block;margin-top:16px;text-align:center;font-size:12.5px;color:var(--muted);}
        .back a{color:var(--green-900);}
    </style>
</head>
<body>
<div class="card">
    <img src="{{ asset('branding/logo-mark.png') }}" alt="Festival Pelajar Muslim">
    <h1>Kunci mode uji</h1>
    <p>Halaman ini untuk pengujian internal. Masukkan kunci uji untuk membuka form coba ujian.</p>

    @if ($errors->any())
        <p class="err">{{ $errors->first() }}</p>
    @endif

    <form method="POST" action="{{ route('cbt.guest.unlock') }}">
        @csrf
        <label for="k">Kunci</label>
        <input id="k" type="password" name="k" autocomplete="off" required autofocus>
        <button type="submit">Buka mode uji</button>
    </form>

    <p class="back"><a href="{{ route('cbt.landing') }}">← Kembali ke portal ujian</a></p>
</div>
</body>
</html>
