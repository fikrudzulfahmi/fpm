<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Competition;
use App\Models\Event;
use App\Models\OlympiadAttempt;
use App\Models\OlympiadRound;
use App\Models\OlympiadSubject;
use App\Models\Participant;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\View\View;

/**
 * Halaman cetak untuk panitia: urutan tampil, daftar akun CBT, dan nilai akhir.
 * Semua halaman memakai layout Blade ringan (tanpa app shell React) supaya
 * hasil cetak bersih di A4 dan bisa langsung disimpan sebagai PDF.
 */
class PrintController extends Controller
{
    public function order(Competition $competition): View
    {
        $event = $this->event();
        $this->guardCompetition($competition, $event);

        // Cabang CBT (olimpiade) tidak memakai undian; urutan tampil tidak dicetak.
        abort_if($this->usesCbt($competition), 404);

        $registrations = $competition->registrations()
            ->with(['school:id,school_name', 'participants:id,registration_id,full_name,nisn'])
            ->where('status', 'approved')
            ->orderByRaw('performance_number IS NULL, performance_number')
            ->orderBy('id')
            ->get();

        $rows = $registrations->values()->map(fn ($registration, $index) => [
            'no' => $index + 1,
            'performance_number' => $registration->performance_number,
            'name' => $registration->displayName(),
            'school' => $registration->school?->school_name,
            'gender' => $registration->gender ? $registration->genderLabel() : null,
            'members' => $registration->participants->pluck('full_name')->implode(', '),
        ]);

        return view('print.order', [
            'event' => $event,
            'docNumber' => sprintf('%03d/URT/%s/%s', $competition->id, $event->shortCode(), $event->year),
            'competition' => $competition,
            'rows' => $rows,
            'isGroup' => $competition->isGroup(),
            'printedAt' => now(),
            'title' => 'Daftar Urutan Tampil',
            'docTitle' => 'Urutan Tampil',
            'subtitle' => 'Daftar nama peserta yang sudah disetujui panitia cabang lomba',
            'meta' => [
                'Cabang lomba' => $competition->name,
                'Jumlah peserta' => $rows->count().' peserta',
                'Status' => 'Peserta disetujui',
            ],
        ]);
    }

    public function accounts(Competition $competition): View
    {
        $event = $this->event();
        $this->guardCompetition($competition, $event);

        $registrationIds = $competition->registrations()
            ->where('status', 'approved')
            ->pluck('id');

        $participants = Participant::query()
            ->with(['registration.school:id,school_name'])
            ->whereIn('registration_id', $registrationIds)
            ->orderByRaw('cbt_username IS NULL, cbt_username')
            ->orderBy('full_name')
            ->get();

        $rows = $participants->values()->map(fn (Participant $participant, $index) => [
            'no' => $index + 1,
            'name' => $participant->full_name,
            'nisn' => $participant->nisn,
            'school' => $participant->registration?->school?->school_name,
            'username' => $participant->cbt_username,
            'password' => $participant->cbt_password,
        ]);

        $ready = $rows->filter(fn ($row) => ! empty($row['username']))->count();

        return view('print.accounts', [
            'event' => $event,
            'confidential' => true,
            'docNumber' => sprintf('%03d/AKUN/%s/%s', $competition->id, $event->shortCode(), $event->year),
            'competition' => $competition,
            'rows' => $rows,
            'quota' => Participant::CBT_QUOTA,
            'printedAt' => now(),
            'title' => 'Daftar Akun CBT Peserta',
            'docTitle' => 'Akun CBT',
            'subtitle' => 'Kredensial masuk portal ujian /olimpiade — serahkan kepada peserta atau pendamping sekolah',
            'meta' => [
                'Cabang lomba' => $competition->name,
                'Akun dibuat' => $ready.' dari '.$rows->count().' peserta',
                'Kuota' => $rows->count().' / '.Participant::CBT_QUOTA.' akun',
            ],
        ]);
    }

    /**
     * Unduh kartu akun CBT semua peserta cabang sebagai PDF (8 kartu/lembar).
     */
    public function cardsPdf(Competition $competition): \Symfony\Component\HttpFoundation\Response
    {
        $event = $this->event();
        $this->guardCompetition($competition, $event);
        abort_unless($this->usesCbt($competition), 404);

        $rows = $this->cbtCardRows($competition);

        return Pdf::loadView('print.cards-pdf', [
            'event' => $event,
            'competition' => $competition,
            'school' => null,
            'pages' => $rows->chunk(8),
            'total' => $rows->count(),
            'printedAt' => now(),
        ])->setPaper('a4', 'portrait')->download('kartu-akun-cbt-'.$competition->id.'.pdf');
    }

    /**
     * Baris kartu akun CBT (satu baris = satu peserta).
     *
     * @return \Illuminate\Support\Collection<int, array<string, mixed>>
     */
    private function cbtCardRows(Competition $competition)
    {
        $registrationIds = $competition->registrations()
            ->where('status', 'approved')
            ->pluck('id');

        return Participant::query()
            ->with(['registration.school:id,school_name'])
            ->whereIn('registration_id', $registrationIds)
            ->whereNotNull('cbt_username')
            ->orderBy('cbt_username')
            ->get()
            ->values()
            ->map(fn (Participant $participant, $index) => [
                'no' => $index + 1,
                'name' => $participant->full_name,
                'nisn' => $participant->nisn,
                'school' => $participant->registration?->school?->school_name,
                'username' => $participant->cbt_username,
                'password' => $participant->cbt_password,
            ]);
    }

    /**
     * Kartu akun CBT: 8 kartu per lembar A4 (2 kolom x 4 baris), siap dipotong.
     */
    public function cards(Competition $competition): View
    {
        $event = $this->event();
        $this->guardCompetition($competition, $event);
        abort_unless($this->usesCbt($competition), 404);

        $rows = $this->cbtCardRows($competition);

        return view('print.cards', [
            'event' => $event,
            'confidential' => true,
            'docNumber' => sprintf('%03d/KARTU/%s/%s', $competition->id, $event->shortCode(), $event->year),
            'competition' => $competition,
            'pages' => $rows->chunk(8),
            'total' => $rows->count(),
            'printedAt' => now(),
            'downloadUrl' => route('admin.peserta.cetak-kartu-pdf', $competition),
            'title' => 'Kartu Akun CBT Peserta',
            'docTitle' => 'Kartu Akun CBT',
            'subtitle' => 'Potong per kartu, serahkan kepada peserta atau pendamping sekolah',
            'meta' => [
                'Cabang lomba' => $competition->name,
                'Jumlah kartu' => $rows->count().' kartu',
                'Per lembar' => '8 kartu (2 x 4)',
            ],
        ]);
    }

    public function scores(Request $request): View
    {
        $event = $this->event();
        $subjectId = $request->integer('subject_id') ?: null;

        $subjects = OlympiadSubject::query()
            ->where('event_id', $event?->id)
            ->orderBy('name')
            ->get(['id', 'name']);

        $attempts = OlympiadAttempt::query()
            ->whereNotNull('participant_id')
            ->with([
                'subject:id,name,passing_score',
                'round:id,subject_id,name,sort_order',
                'participant:id,full_name,nisn,cbt_username',
                'participant.registration.school:id,school_name',
                'user:id,name',
            ])
            ->when($subjectId, fn ($q) => $q->where('subject_id', $subjectId))
            ->whereIn('subject_id', $subjects->pluck('id'))
            ->orderBy('subject_id')
            ->orderBy('round_id')
            ->orderByDesc('score')
            ->orderBy('finished_at')
            ->get();

        $rounds = OlympiadRound::query()
            ->whereIn('subject_id', $subjects->pluck('id'))
            ->orderBy('subject_id')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get(['id', 'subject_id', 'name', 'sort_order']);

        $groups = [];

        foreach ($rounds as $round) {
            $groupAttempts = $attempts
                ->where('subject_id', $round->subject_id)
                ->where('round_id', $round->id)
                ->values();

            if ($groupAttempts->isEmpty()) {
                continue;
            }

            $groups[] = [
                'subject' => $subjects->firstWhere('id', $round->subject_id)?->name,
                'round' => $round->name,
                'heading' => 'Babak '.$round->name,
                'rows' => $groupAttempts->values()->map(fn (OlympiadAttempt $attempt, $index) => [
                    'rank' => $index + 1,
                    'name' => $attempt->displayName(),
                    'school' => $attempt->displaySchool(),
                    'username' => $attempt->participant?->cbt_username,
                    'correct' => $attempt->correct_count,
                    'total' => $attempt->total_questions,
                    'score' => $attempt->score,
                    'status' => $attempt->status,
                    'finished_at' => $attempt->finished_at,
                ]),
            ];
        }

        $groups = $this->attachScoresWithoutRound($attempts, $groups, $subjects);
        $filterName = $subjectId
            ? ($subjects->firstWhere('id', $subjectId)?->name ?? 'Mapel')
            : 'Semua mapel';

        return view('print.scores', [
            'event' => $event,
            'docNumber' => sprintf('NILAI/%s/%s', $event->shortCode(), $event->year),
            'groups' => $groups,
            'subjects' => $subjects,
            'filter' => ['subject_id' => $subjectId],
            'printedAt' => now(),
            'title' => 'Rekap Nilai Akhir CBT',
            'docTitle' => 'Nilai Akhir',
            'subtitle' => $filterName.' — '.count($groups).' babak tercetak',
            'meta' => [
                'Mapel' => $filterName,
                'Babak tercetak' => count($groups).' babak',
                'Jumlah baris' => collect($groups)->sum(fn ($group) => $group['rows']->count()).' nilai',
            ],
        ]);
    }

    /**
     * Percobaan lama tanpa round_id tetap dicetak agar nilai tidak hilang.
     */
    private function attachScoresWithoutRound(Collection $attempts, array $groups, Collection $subjects): array
    {
        $orphans = $attempts->whereNull('round_id')->values();

        if ($orphans->isEmpty()) {
            return $groups;
        }

        foreach ($orphans->groupBy('subject_id') as $sid => $rows) {
            $groups[] = [
                'subject' => $subjects->firstWhere('id', (int) $sid)?->name,
                'round' => 'Tanpa babak',
                'heading' => 'Tanpa babak',
                'rows' => $rows->values()->map(fn (OlympiadAttempt $attempt, $index) => [
                    'rank' => $index + 1,
                    'name' => $attempt->displayName(),
                    'school' => $attempt->displaySchool(),
                    'username' => $attempt->participant?->cbt_username,
                    'correct' => $attempt->correct_count,
                    'total' => $attempt->total_questions,
                    'score' => $attempt->score,
                    'status' => $attempt->status,
                    'finished_at' => $attempt->finished_at,
                ]),
            ];
        }

        return $groups;
    }

    private function event(): Event
    {
        $event = Event::current();
        abort_if(! $event, 404, 'Belum ada event aktif.');

        return $event;
    }

    private function guardCompetition(Competition $competition, Event $event): void
    {
        abort_if((int) $competition->event_id !== (int) $event->id, 404);
    }

    /**
     * Cabang yang ujiannya lewat portal CBT (olimpiade): punya mapel CBT
     * atau namanya mengandung "olimpiade".
     */
    private function usesCbt(Competition $competition): bool
    {
        if (OlympiadSubject::where('competition_id', $competition->id)->exists()) {
            return true;
        }

        $label = Str::lower(trim(($competition->name ?? '').' '.($competition->slug ?? '')));

        return Str::contains($label, ['olimpiade', 'olympiad']);
    }
}
