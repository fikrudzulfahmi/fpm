@extends('print.layout')

@php
    $hasNumber = $rows->contains(fn ($row) => ! empty($row['performance_number']));
@endphp

@section('content')
    @if ($rows->isEmpty())
        <p class="empty">Belum ada peserta disetujui pada cabang ini.</p>
    @else
        <table>
            <thead>
                <tr>
                    <th class="num">{{ $hasNumber ? 'No. Tampil' : 'No' }}</th>
                    <th>{{ $isGroup ? 'Nama Tim' : 'Nama Peserta' }}</th>
                    <th>Sekolah</th>
                    @if ($isGroup)
                        <th>Anggota</th>
                    @endif
                    <th>Gender</th>
                </tr>
            </thead>
            <tbody>
                @foreach ($rows as $row)
                    <tr>
                        <td class="num strong">{{ $row['performance_number'] ?? $row['no'] }}</td>
                        <td class="strong">{{ $row['name'] }}</td>
                        <td>{{ $row['school'] ?? '—' }}</td>
                        @if ($isGroup)
                            <td class="muted">{{ $row['members'] ?: '—' }}</td>
                        @endif
                        <td>{{ $row['gender'] ?? '—' }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>

        <p class="note">
            @if ($hasNumber)
                Nomor pada tabel adalah nomor tampil hasil undian panitia.
            @else
                Nomor tampil belum diundi untuk cabang ini, sehingga urutan masih mengikuti urutan pendaftaran.
            @endif
        </p>
    @endif
@endsection
