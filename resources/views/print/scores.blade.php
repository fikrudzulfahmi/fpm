@extends('print.layout')

@php
    $statusLabel = [
        'submitted' => 'Selesai',
        'finished' => 'Selesai',
        'in_progress' => 'Berjalan',
        'expired' => 'Waktu habis',
    ];
@endphp

@section('content')
    @if (empty($groups))
        <p class="empty">Belum ada nilai ujian untuk filter ini.</p>
    @else
        @foreach ($groups as $group)
            <div class="group-title">
                <h3>{{ $group['subject'] ?? 'Mapel' }} — {{ $group['heading'] ?? $group['round'] }}</h3>
                <span>{{ $group['rows']->count() }} peserta</span>
            </div>

            <table>
                <thead>
                    <tr>
                        <th class="num">Rank</th>
                        <th>Nama Peserta</th>
                        <th>Sekolah</th>
                        <th>Username</th>
                        <th class="center">Benar</th>
                        <th class="num">Nilai</th>
                        <th>Status</th>
                        <th>Selesai</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach ($group['rows'] as $row)
                        <tr>
                            <td class="num strong">{{ $row['rank'] }}</td>
                            <td class="strong">{{ $row['name'] }}</td>
                            <td>{{ $row['school'] ?? '—' }}</td>
                            <td class="mono">{{ $row['username'] ?? '—' }}</td>
                            <td class="center">{{ $row['correct'] ?? 0 }} / {{ $row['total'] ?? 0 }}</td>
                            <td class="num strong">{{ $row['score'] ?? 0 }}</td>
                            <td>{{ $statusLabel[$row['status']] ?? ucfirst((string) $row['status']) }}</td>
                            <td class="muted">{{ $row['finished_at']?->translatedFormat('d M Y, H:i') ?? '—' }}</td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        @endforeach

        <p class="note">
            Nilai akhir dihitung otomatis dari jawaban benar dibagi jumlah soal yang disajikan.
            Peringkat diurutkan dari nilai tertinggi; bila nilai sama, waktu selesai lebih cepat di atas.
        </p>
    @endif
@endsection
