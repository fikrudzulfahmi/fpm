<?php

use App\Http\Controllers\Admin\CertificateSettingController;
use App\Http\Controllers\Admin\CompetitionController;
use App\Http\Controllers\Admin\DocumentController as AdminDocumentController;
use App\Http\Controllers\Admin\ElearningController as AdminElearningController;
use App\Http\Controllers\Admin\ParticipantController;
use App\Http\Controllers\Admin\PrintController;
use App\Http\Controllers\Admin\CriterionController;
use App\Http\Controllers\Admin\EventController;
use App\Http\Controllers\Admin\RegistrationController as AdminRegistrationController;
use App\Http\Controllers\Admin\SchoolController;
use App\Http\Controllers\Admin\ScoreController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CertificateController;
use App\Http\Controllers\CbtCardController;
use App\Http\Controllers\ClaimController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\LetterController;
use App\Http\Controllers\DocumentController;
use App\Http\Controllers\Cbt\AuthController as CbtAuthController;
use App\Http\Controllers\Cbt\ExamController as CbtExamController;
use App\Http\Controllers\Cbt\GuestTestController as CbtGuestController;
use App\Http\Controllers\ElearningController;
use App\Http\Controllers\PublicController;
use App\Http\Controllers\RegistrationController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Publik
|--------------------------------------------------------------------------
*/

// Halaman publik (guest) — tanpa auth.
Route::get('/', [PublicController::class, 'index'])->name('home');
Route::get('/lomba', [PublicController::class, 'lomba'])->name('lomba.index');
Route::get('/lomba/{competition:slug}', [PublicController::class, 'show'])->name('lomba.show');
Route::get('/hasil', [PublicController::class, 'hasil'])->name('hasil');
Route::get('/unduh', [DocumentController::class, 'index'])->name('unduh.index');
Route::get('/unduh/{document}/berkas', [DocumentController::class, 'download'])
    ->middleware('throttle:60,1')
    ->name('unduh.file');

/*
|--------------------------------------------------------------------------
| Autentikasi
|--------------------------------------------------------------------------
*/

Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])
        ->middleware('throttle:10,1')
        ->name('login.store');

    Route::get('/klaim', [ClaimController::class, 'index'])->name('klaim.index');
    Route::post('/klaim/cek', [ClaimController::class, 'cek'])
        ->middleware('throttle:20,1')
        ->name('klaim.cek');
    Route::post('/klaim/daftar', [ClaimController::class, 'daftar'])
        ->middleware('throttle:10,1')
        ->name('klaim.daftar');
});

// Portal CBT olimpiade — halaman sendiri, tanpa navbar situs utama.
// Peserta login memakai akun CBT hasil generate panitia.
Route::prefix('olimpiade')->name('cbt.')->group(function () {
    Route::get('/', [CbtExamController::class, 'landing'])->name('landing');
    Route::get('/masuk', [CbtAuthController::class, 'showLogin'])->name('login');
    Route::post('/masuk', [CbtAuthController::class, 'login'])
        ->middleware('throttle:10,1')
        ->name('login.attempt');
    Route::post('/keluar', [CbtAuthController::class, 'logout'])->name('logout');

    // Mode uji developer: attempt tamu tanpa akun, hanya bila flag aktif.
    Route::get('/coba', [CbtGuestController::class, 'form'])->name('guest');
    Route::post('/coba/kunci', [CbtGuestController::class, 'unlock'])
        ->middleware('throttle:10,1')
        ->name('guest.unlock');
    Route::post('/coba', [CbtGuestController::class, 'start'])
        ->middleware('throttle:20,1')
        ->name('guest.start');

    Route::middleware('cbt')->group(function () {
        Route::get('/ruang', [CbtExamController::class, 'dashboard'])->name('dashboard');
        Route::get('/babak/{round}', [CbtExamController::class, 'showRound'])->name('round');
        Route::post('/babak/{round}/mulai', [CbtExamController::class, 'start'])
            ->middleware('throttle:20,1')
            ->name('start');

    });

    // Halaman ujian tidak memakai middleware cbt karena attempt tamu (mode uji)
    // tidak punya sesi peserta. Kepemilikan attempt diperiksa di controller:
    // sesi peserta untuk akun asli, token di sesi browser untuk attempt tamu.
    Route::get('/ujian/{attempt:access_token}', [CbtExamController::class, 'attempt'])->name('attempt');
    Route::post('/ujian/{attempt:access_token}/jawab', [CbtExamController::class, 'answer'])
        ->middleware('throttle:240,1')
        ->name('answer');
    Route::post('/ujian/{attempt:access_token}/tanda', [CbtExamController::class, 'flag'])
        ->middleware('throttle:240,1')
        ->name('flag');
    Route::post('/ujian/{attempt:access_token}/selesai', [CbtExamController::class, 'submit'])->name('submit');
    Route::get('/hasil/{attempt:access_token}', [CbtExamController::class, 'result'])->name('result');
});

// Pengerjaan ujian hanya lewat portal CBT (/olimpiade) memakai akun peserta.
// Rute elearning lama dihapus supaya tidak ada jalur ujian tanpa akun/babak.

Route::post('/logout', [AuthController::class, 'logout'])
    ->middleware('auth')
    ->name('logout');

/*
|--------------------------------------------------------------------------
| Dashboard (admin atau sekolah, ditentukan di controller)
|--------------------------------------------------------------------------
*/

Route::get('/dashboard', [DashboardController::class, 'index'])
    ->middleware('auth')
    ->name('dashboard');

/*
|--------------------------------------------------------------------------
| Area sekolah
|--------------------------------------------------------------------------
*/

Route::middleware(['auth', 'school'])->group(function () {
    Route::get('/daftar', [RegistrationController::class, 'create'])->name('pendaftaran.create');
    Route::post('/daftar', [RegistrationController::class, 'store'])->middleware('throttle:30,1')->name('pendaftaran.store');

    Route::get('/pendaftaran/{registration}', [RegistrationController::class, 'show'])
        ->name('pendaftaran.show');

    Route::get('/api/nisn-check', [RegistrationController::class, 'nisnCheck'])
        ->middleware('throttle:60,1')
        ->name('api.nisn-check');

    Route::get('/sertifikat/{registration}', [CertificateController::class, 'participant'])
        ->name('sertifikat.participant');

    Route::get('/sertifikat/{registration}/peserta/{participant}', [CertificateController::class, 'perParticipant'])
        ->name('sertifikat.per-peserta');

    Route::get('/pendaftaran/{registration}/surat', [LetterController::class, 'show'])
        ->name('pendaftaran.surat');

    Route::post('/pendaftaran/{registration}/surat', [RegistrationController::class, 'uploadLetter'])
        ->middleware('throttle:10,1')
        ->name('pendaftaran.surat-unggah');

    // Kartu akun CBT milik sekolah ini (8 kartu per lembar A4).
    Route::get('/pendaftaran/{registration}/kartu-cbt', [CbtCardController::class, 'show'])
        ->name('pendaftaran.kartu-cbt');
    Route::get('/pendaftaran/{registration}/kartu-cbt.pdf', [CbtCardController::class, 'pdf'])
        ->name('pendaftaran.kartu-cbt.pdf');
});

// Alias lama: sekolah yang masih mengetuk /elearning diarahkan ke portal CBT.
Route::middleware('auth')->get('/elearning', fn () => redirect('/olimpiade'))->name('elearning.index');

/*
|--------------------------------------------------------------------------
| Area panitia — boleh diakses admin penuh & juri
|--------------------------------------------------------------------------
*/

Route::middleware(['auth', 'admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        // Nilai (juri & panitia)
        Route::get('/nilai', [ScoreController::class, 'index'])->name('nilai.index');
        Route::post('/nilai', [ScoreController::class, 'upsert'])->name('nilai.upsert');
        Route::post('/nilai/publikasi', [ScoreController::class, 'publish'])->name('nilai.publish');

        // Unduh piagam juara (juri tidak butuh, tapi tidak merugikan)
        Route::get('/piagam/{registration}', [CertificateController::class, 'award'])
            ->name('piagam');

        Route::get('/piagam/{registration}/peserta/{participant}', [CertificateController::class, 'perParticipant'])
            ->name('piagam.per-peserta');
    });

/*
|--------------------------------------------------------------------------
| Area panitia penuh — manajemen data induk
|--------------------------------------------------------------------------
*/

Route::middleware(['auth', 'admin', 'full-admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        // Pendaftaran
        Route::get('/pendaftaran', [AdminRegistrationController::class, 'index'])
            ->name('pendaftaran.index');
        Route::get('/pendaftaran/{registration}', [AdminRegistrationController::class, 'show'])
            ->name('pendaftaran.show');
        Route::post('/pendaftaran/{registration}/setujui', [AdminRegistrationController::class, 'approve'])
            ->name('pendaftaran.approve');
        Route::post('/pendaftaran/{registration}/tolak', [AdminRegistrationController::class, 'reject'])
            ->name('pendaftaran.reject');
        Route::post('/pendaftaran/{registration}/verifikasi-ulang', [AdminRegistrationController::class, 'reverifyAi'])
            ->name('pendaftaran.reverify-ai');

        Route::get('/pendaftaran/{registration}/surat', [LetterController::class, 'show'])
            ->name('pendaftaran.surat-unduh');

        Route::post('/pendaftaran/{registration}/surat', [\App\Http\Controllers\RegistrationController::class, 'uploadLetter'])
            ->middleware('throttle:10,1')
            ->name('pendaftaran.surat-unggah');

        // Peserta per cabang lomba (daftar + undian nomor tampil)
        Route::get('/peserta-lomba', [ParticipantController::class, 'index'])
            ->name('peserta.index');
        Route::get('/peserta-lomba/{competition}', [ParticipantController::class, 'show'])
            ->name('peserta.show');
        Route::post('/peserta-lomba/{competition}/akun-cbt', [ParticipantController::class, 'generateCbt'])
            ->name('peserta-lomba.cbt');
        Route::post('/peserta-lomba/{competition}/undian', [ParticipantController::class, 'draw'])
            ->name('peserta.draw');

        // Cetak untuk panitia: urutan tampil & daftar akun CBT peserta.
        Route::get('/peserta-lomba/{competition}/cetak-urutan', [PrintController::class, 'order'])
            ->name('peserta.cetak-urutan');
        Route::get('/peserta-lomba/{competition}/cetak-akun', [PrintController::class, 'accounts'])
            ->name('peserta.cetak-akun');
        Route::get('/peserta-lomba/{competition}/cetak-kartu', [PrintController::class, 'cards'])
            ->name('peserta.cetak-kartu');
        Route::get('/peserta-lomba/{competition}/cetak-kartu.pdf', [PrintController::class, 'cardsPdf'])
            ->name('peserta.cetak-kartu-pdf');

        // Master sekolah
        Route::get('/sekolah', [SchoolController::class, 'index'])->name('sekolah.index');
        Route::post('/sekolah', [SchoolController::class, 'store'])->name('sekolah.store');
        Route::post('/sekolah/impor', [SchoolController::class, 'import'])->name('sekolah.import');
        Route::put('/sekolah/{school}', [SchoolController::class, 'update'])->name('sekolah.update');
        Route::delete('/sekolah/{school}', [SchoolController::class, 'destroy'])->name('sekolah.destroy');
        Route::post('/sekolah/{school}/lepas-klaim', [SchoolController::class, 'release'])
            ->name('sekolah.release');
        Route::post('/sekolah/{school}/reset-sandi', [SchoolController::class, 'resetPassword'])
            ->middleware('throttle:20,1')
            ->name('sekolah.reset-password');

        // Akun panitia & juri
        Route::get('/akun', [UserController::class, 'index'])->name('akun.index');
        Route::post('/akun', [UserController::class, 'store'])->name('akun.store');
        Route::put('/akun/{user}', [UserController::class, 'update'])->name('akun.update');
        Route::post('/akun/{user}/reset-password', [UserController::class, 'resetPassword'])
            ->name('akun.reset-password');
        Route::delete('/akun/{user}', [UserController::class, 'destroy'])->name('akun.destroy');

        // Event & cabang lomba
        Route::get('/event', [EventController::class, 'index'])->name('events.index');
        Route::post('/event', [EventController::class, 'store'])->name('events.store');
        Route::put('/event/{event}', [EventController::class, 'update'])->name('events.update');
        Route::delete('/event/{event}', [EventController::class, 'destroy'])->name('events.destroy');
        Route::post('/event/{event}/aktifkan', [EventController::class, 'activate'])
            ->name('events.activate');
        Route::post('/event/{event}/logo', [EventController::class, 'uploadLogo'])
            ->name('events.logo');
        Route::delete('/event/{event}/logo', [EventController::class, 'deleteLogo'])
            ->name('events.logo.destroy');
        Route::put('/event/{event}/setelan', [EventController::class, 'updateSettings'])
            ->name('events.settings');

        // Manajemen cabang lomba (event aktif)
        Route::get('/lomba', [CompetitionController::class, 'index'])->name('competitions.index');
        Route::post('/lomba', [CompetitionController::class, 'store'])->name('competitions.store');
        Route::put('/lomba/{competition}', [CompetitionController::class, 'update'])
            ->name('competitions.update');
        Route::post('/lomba/{competition}/status', [CompetitionController::class, 'toggleOpen'])
            ->name('competitions.status');
        Route::post('/lomba/{competition}/pj-akun', [CompetitionController::class, 'createPjAccount'])
            ->name('competitions.pj');
        Route::delete('/lomba/{competition}', [CompetitionController::class, 'destroy'])
            ->name('competitions.destroy');

        // Sertifikat peserta & piagam juara
        Route::get('/sertifikat', [CertificateSettingController::class, 'index'])->name('sertifikat.index');
        Route::put('/sertifikat', [CertificateSettingController::class, 'update'])->name('sertifikat.update');
        Route::post('/sertifikat/latar', [CertificateSettingController::class, 'uploadBackground'])
            ->name('sertifikat.latar');
        Route::delete('/sertifikat/latar', [CertificateSettingController::class, 'deleteBackground'])
            ->name('sertifikat.latar.destroy');
        Route::get('/sertifikat/pratinjau', [CertificateSettingController::class, 'preview'])
            ->name('sertifikat.pratinjau');

        // Berkas unduhan (juknis, kisi-kisi, lampiran)
        Route::get('/berkas', [AdminDocumentController::class, 'index'])->name('berkas.index');
        Route::post('/berkas', [AdminDocumentController::class, 'store'])->name('berkas.store');
        Route::put('/berkas/{document}', [AdminDocumentController::class, 'update'])->name('berkas.update');
        Route::delete('/berkas/{document}', [AdminDocumentController::class, 'destroy'])->name('berkas.destroy');

        // Koreksi nilai akhir (katrol) — hanya panitia penuh.
        Route::post('/nilai/koreksi', [ScoreController::class, 'adjust'])->name('nilai.adjust');

        // Kriteria penilaian per cabang lomba.
        Route::put('/lomba/{competition}/kriteria', [CriterionController::class, 'sync'])
            ->name('lomba.kriteria');

        // Elearning olimpiade: mapel per edisi, bank soal, rekap nilai.
        Route::get('/elearning', [AdminElearningController::class, 'index'])->name('elearning.index');
        Route::post('/elearning', [AdminElearningController::class, 'store'])->name('elearning.store');
        Route::put('/elearning/{subject}', [AdminElearningController::class, 'update'])->name('elearning.update');
        Route::delete('/elearning/{subject}', [AdminElearningController::class, 'destroy'])->name('elearning.destroy');
        // Rute literal harus di atas wildcard {subject} agar tidak dianggap subject.
        Route::post('/elearning/soal/babak', [AdminElearningController::class, 'assignRound'])->name('elearning.questions.assign-round');
        Route::get('/elearning/{subject}/babak', [AdminElearningController::class, 'rounds'])->name('elearning.rounds');
        Route::post('/elearning/{subject}/babak', [AdminElearningController::class, 'storeRound'])->name('elearning.rounds.store');
        Route::put('/elearning/babak/{round}', [AdminElearningController::class, 'updateRound'])->name('elearning.rounds.update');
        Route::delete('/elearning/babak/{round}', [AdminElearningController::class, 'destroyRound'])->name('elearning.rounds.destroy');
        Route::post('/elearning/babak/{round}/publikasi', [AdminElearningController::class, 'publishRound'])->name('elearning.rounds.publish');
        Route::get('/elearning/{subject}/soal', [AdminElearningController::class, 'questions'])->name('elearning.questions');
        Route::post('/elearning/{subject}/soal', [AdminElearningController::class, 'storeQuestion'])->name('elearning.questions.store');
        Route::post('/elearning/{subject}/soal/impor', [AdminElearningController::class, 'import'])->name('elearning.questions.import');
        Route::get('/elearning/soal/template', [AdminElearningController::class, 'questionTemplate'])->name('elearning.questions.template');
        Route::post('/elearning/{subject}/soal/impor-berkas', [AdminElearningController::class, 'importFile'])->name('elearning.questions.import-file');
        Route::get('/elearning/{subject}/soal/ekspor', [AdminElearningController::class, 'exportQuestions'])->name('elearning.questions.export');
        Route::post('/elearning/babak-standar', [AdminElearningController::class, 'bulkRounds'])->name('elearning.rounds.bulk');
        Route::put('/elearning/soal/{question}', [AdminElearningController::class, 'updateQuestion'])->name('elearning.questions.update');
        Route::delete('/elearning/soal/{question}', [AdminElearningController::class, 'destroyQuestion'])->name('elearning.questions.destroy');
        Route::get('/elearning/hasil', [AdminElearningController::class, 'results'])->name('elearning.results');
        Route::get('/elearning/hasil/unduh', [AdminElearningController::class, 'export'])->name('elearning.export');
        Route::get('/elearning/hasil/cetak', [PrintController::class, 'scores'])->name('elearning.cetak-nilai');
    });
