<?php

/*
|--------------------------------------------------------------------------
| Informasi resmi Festival Pelajar Muslim XII
|--------------------------------------------------------------------------
|
| Sumber: poster resmi panitia (Harlah ke-59 SMKS Islam 1 Kota Blitar).
| Nilai di sini dipakai halaman publik (tanggal, lokasi, kontak) supaya
| perubahan informasi tidak perlu menyentuh komponen React.
|
*/

return [
    'edition' => 'XII',
    'school' => 'SMKS Islam 1 Kota Blitar',
    'audience' => 'SMP/MTs se-Karesidenan Kediri',
    'audience_short' => 'SMP/MTs',
    'occasion' => 'Harlah ke-59 SMKS Islam 1 Kota Blitar',
    'occasion_short' => 'Harlah ke-59',
    'tagline' => 'Dalam rangka Harlah ke-59 SMKS Islam 1 Kota Blitar',
    'is_free' => true,
    'prize_note' => 'Total hadiah puluhan juta rupiah',

    'registration' => [
        'start' => '2026-11-20',
        'end' => '2027-01-22',
        'start_label' => 'Jumat, 20 November 2026',
        'end_label' => 'Jumat, 22 Januari 2027',
        'window_label' => '20 November 2026 – 22 Januari 2027',
    ],

    'technical_meeting' => [
        'date' => '2027-01-25',
        'label' => 'Senin, 25 Januari 2027',
    ],

    'event_date' => [
        'date' => '2027-01-30',
        'label' => 'Sabtu, 30 Januari 2027',
        'short' => '30 Januari 2027',
    ],

    'venue' => [
        'name' => 'SMKS Islam 1 Kota Blitar',
        'address' => 'Jl. Musi No. 6, Blitar 66117',
        'city' => 'Kota Blitar, Jawa Timur',
    ],

    'contacts' => [
        ['name' => 'Admin FPM', 'role' => 'Narahubung Panitia', 'phone' => '0856-0858-9057'],
    ],

    // Mode uji coba ujian tanpa akun peserta (khusus developer/staging).
    // Saat aktif, /olimpiade/coba membuat attempt tamu yang tidak masuk peringkat.
    'cbt_guest_test' => (bool) env('FPM_CBT_GUEST_TEST', false),

    // Kunci rahasia untuk membuka mode uji di server yang flag-nya mati
    // (mis. produksi): buka /olimpiade/coba?k=<kunci> sekali, sesi mengingatnya.
    'cbt_guest_test_key' => env('FPM_CBT_GUEST_TEST_KEY'),

    // Fitur kartu akun CBT di dashboard sekolah. Dimatikan dulu: kode tetap ada,
    // tombol disembunyikan dan rute sekolah 404 sampai flag dinyalakan lagi.
    'school_cbt_cards' => (bool) env('FPM_SCHOOL_CBT_CARDS', false),

    'website' => 'https://smkislam1blitar.sch.id',
    'registration_url' => 'https://fpm.smkislam1blitar.sch.id',
    'instagram' => 'https://instagram.com/stmi_punyacerita',
    'instagram_handle' => '@stmi_punyacerita',
];
