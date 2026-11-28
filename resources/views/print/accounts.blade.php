@extends('print.layout')

@section('content')
    @if ($rows->isEmpty())
        <p class="empty">Belum ada peserta disetujui pada cabang ini.</p>
    @else
        <table>
            <thead>
                <tr>
                    <th class="num">No</th>
                    <th>Nama Peserta</th>
                    <th>NISN</th>
                    <th>Sekolah</th>
                    <th>Username</th>
                    <th>Password</th>
                </tr>
            </thead>
            <tbody>
                @foreach ($rows as $row)
                    <tr>
                        <td class="num">{{ $row['no'] }}</td>
                        <td class="strong">{{ $row['name'] }}</td>
                        <td class="mono">{{ $row['nisn'] ?? '—' }}</td>
                        <td>{{ $row['school'] ?? '—' }}</td>
                        <td class="mono strong">{{ $row['username'] ?? 'belum dibuat' }}</td>
                        <td class="mono">{{ $row['password'] ?? '—' }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>

        <p class="note">
            Kredensial dipakai untuk masuk portal ujian <b>/olimpiade</b>. Password dibuat otomatis tanpa
            huruf mirip (i, l, o, 0, 1). Dokumen berisi data rahasia — cetak secukupnya, serahkan hanya
            kepada peserta atau pendamping sekolah, dan minta peserta mengganti password setelah masuk pertama.
        </p>
    @endif
@endsection
