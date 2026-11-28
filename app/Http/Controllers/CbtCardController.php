<?php

namespace App\Http\Controllers;

use App\Models\Competition;
use App\Models\Event;
use App\Models\OlympiadSubject;
use App\Models\Participant;
use App\Models\Registration;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\View\View;
use Symfony\Component\HttpFoundation\Response;

/**
 * Kartu akun CBT untuk sekolah pendaftar: satu lembar A4 berisi 8 kartu
 * (2 kolom x 4 baris) berisi username & password peserta milik sekolah itu.
 */
class CbtCardController extends Controller
{
    public function show(Request $request, Registration $registration): View
    {
        $this->authorizeRegistration($request, $registration);

        $competition = $registration->competition;
        $this->guardCbt($competition);

        $event = Event::current() ?? $registration->event;
        $rows = $this->cardRows($registration);

        return view('print.cards', [
            'event' => $event,
            'confidential' => true,
            'docNumber' => sprintf('%03d/KARTU/%s/%s', $competition->id, $event?->shortCode() ?? 'FPM', $event?->year ?? date('Y')),
            'competition' => $competition,
            'pages' => $rows->chunk(8),
            'total' => $rows->count(),
            'printedAt' => now(),
            'showSchoolHeader' => true,
            'schoolName' => $registration->school?->school_name,
            'backUrl' => route('pendaftaran.show', $registration),
            'downloadUrl' => route('pendaftaran.kartu-cbt.pdf', $registration),
            'title' => 'Kartu Akun CBT Peserta',
            'docTitle' => 'Kartu Akun CBT',
            'subtitle' => 'Potong per kartu, serahkan kepada peserta atau pendamping sekolah',
            'meta' => [
                'Cabang lomba' => $competition->name,
                'Sekolah' => $registration->school?->school_name,
                'Jumlah kartu' => $rows->count().' kartu',
                'Per lembar' => '8 kartu (2 x 4)',
            ],
        ]);
    }

    public function pdf(Request $request, Registration $registration): Response
    {
        $this->authorizeRegistration($request, $registration);

        $competition = $registration->competition;
        $this->guardCbt($competition);

        $event = Event::current() ?? $registration->event;
        $rows = $this->cardRows($registration);

        $filename = sprintf(
            'kartu-akun-cbt-%s-%s.pdf',
            Str::slug($competition->name),
            $registration->school?->npsn ?: $registration->id
        );

        return Pdf::loadView('print.cards-pdf', [
            'event' => $event,
            'competition' => $competition,
            'school' => $registration->school,
            'pages' => $rows->chunk(8),
            'total' => $rows->count(),
            'printedAt' => now(),
        ])->setPaper('a4', 'portrait')->download($filename);
    }

    /**
     * @return \Illuminate\Support\Collection<int, array<string, mixed>>
     */
    private function cardRows(Registration $registration)
    {
        return Participant::query()
            ->where('registration_id', $registration->id)
            ->whereNotNull('cbt_username')
            ->orderBy('cbt_username')
            ->get()
            ->values()
            ->map(fn (Participant $participant, $index) => [
                'no' => $index + 1,
                'name' => $participant->full_name,
                'nisn' => $participant->nisn,
                'school' => $registration->school?->school_name,
                'username' => $participant->cbt_username,
                'password' => $participant->cbt_password,
            ]);
    }

    private function authorizeRegistration(Request $request, Registration $registration): void
    {
        // Fitur bisa dimatikan sementara lewat config tanpa menghapus kode.
        abort_unless(config('fpm.school_cbt_cards'), 404);

        $user = $request->user();

        abort_unless($user, 403);

        if (! $user->isAdmin() && (int) $registration->school_id !== (int) $user->school_id) {
            abort(403, 'Kartu akun ini bukan milik sekolah Anda.');
        }
    }

    private function guardCbt(?Competition $competition): void
    {
        abort_unless($competition, 404);

        $isCbt = OlympiadSubject::where('competition_id', $competition->id)->exists()
            || Str::contains(Str::lower($competition->name.' '.$competition->slug), ['olimpiade', 'olympiad']);

        abort_unless($isCbt, 404);
    }
}
