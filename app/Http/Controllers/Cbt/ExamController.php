<?php

namespace App\Http\Controllers\Cbt;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Cbt\GuestTestController;
use App\Http\Middleware\EnsureCbtParticipant;
use App\Models\Event;
use App\Models\OlympiadAnswer;
use App\Models\OlympiadAttempt;
use App\Models\OlympiadQuestion;
use App\Models\OlympiadRound;
use App\Models\OlympiadSubject;
use App\Models\Participant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Portal CBT berdiri sendiri: landing, ruang peserta, pengerjaan, hasil.
 *
 * Alur mengikuti juknis FPM XII 2027 (olimpiade): babak penyisihan lalu final
 * yang diikuti 20 nilai tertinggi, 100 soal/120 menit per babak, nilai sama
 * diambil waktu tercepat. Semua angka itu dibaca dari baris OlympiadRound.
 */
class ExamController extends Controller
{
    public function landing(Request $request): Response
    {
        $event = Event::current();

        return Inertia::render('Cbt/Landing', [
            'event' => [
                'name' => $event?->event_name,
                'year' => $event?->year,
            ],
            'schedule' => AuthController::publicSchedule(),
            // Titik mode uji tampil bila flag uji menyala, sesi sudah membuka
            // kunci, atau server punya kunci (klik akan meminta kunci dulu).
            'guestHidden' => GuestTestController::allowed($request)
                || filled(config('fpm.cbt_guest_test_key')),
        ]);
    }

    public function dashboard(Request $request): Response
    {
        $participant = $this->participant($request);
        $event = Event::current();

        $subjects = OlympiadSubject::query()
            ->where('event_id', $event?->id)
            ->where('is_active', true)
            ->where(fn ($q) => $q->whereNull('competition_id')
                ->orWhere('competition_id', $participant->registration?->competition_id))
            ->with(['rounds' => fn ($q) => $q->where('is_active', true)->ordered()])
            ->orderBy('sort_order')
            ->get();

        $attempts = OlympiadAttempt::query()
            ->where('participant_id', $participant->id)
            ->with('round:id,name,sort_order')
            ->orderBy('id')
            ->get();

        return Inertia::render('Cbt/Dashboard', [
            'participant' => [
                'name' => $participant->full_name,
                'school' => $participant->registration?->school?->school_name,
                'competition' => $participant->registration?->competition?->name,
                'nisn' => $participant->nisn,
            ],
            'subjects' => $subjects->map(function (OlympiadSubject $subject) use ($attempts, $participant) {
                return [
                    'id' => $subject->id,
                    'name' => $subject->name,
                    'description' => $subject->description,
                    'rounds' => $subject->rounds->map(function (OlympiadRound $round) use ($attempts, $participant) {
                        $mine = $attempts->firstWhere('round_id', $round->id);

                        return [
                            'id' => $round->id,
                            'name' => $round->name,
                            'sort_order' => $round->sort_order,
                            'questions_to_serve' => $round->questions_to_serve,
                            'duration_minutes' => $round->duration_minutes,
                            'qualifiers_limit' => $round->qualifiers_limit,
                            'opens_at' => $round->opens_at?->toIso8601String(),
                            'closes_at' => $round->closes_at?->toIso8601String(),
                            'results_published_at' => $round->results_published_at?->toIso8601String(),
                            'question_count' => $round->questions()->where('is_active', true)->count(),
                            'state' => $this->roundState($round, $participant, $mine),
                            'attempt' => $mine ? [
                                'token' => $mine->access_token,
                                'status' => $mine->status,
                                'score' => $mine->score,
                                'correct_count' => $mine->correct_count,
                                'total_questions' => $mine->total_questions,
                                'seconds_left' => $mine->isRunning() ? $mine->secondsLeft() : 0,
                                'finished_at' => $mine->finished_at?->toIso8601String(),
                            ] : null,
                        ];
                    })->values(),
                ];
            })->values(),
        ]);
    }

    public function showRound(Request $request, OlympiadRound $round): Response|RedirectResponse
    {
        $participant = $this->participant($request);
        $this->ensureRoundVisible($round);

        $attempt = OlympiadAttempt::query()
            ->where('round_id', $round->id)
            ->where('participant_id', $participant->id)
            ->latest('id')
            ->first();

        $state = $this->roundState($round, $participant, $attempt);

        if (in_array($state, ['selesai', 'berjalan'], true) && $attempt) {
            return redirect()->route($state === 'berjalan' ? 'cbt.attempt' : 'cbt.result', $attempt->access_token);
        }

        return Inertia::render('Cbt/Round', [
            'subject' => [
                'id' => $round->subject->id,
                'name' => $round->subject->name,
                'description' => $round->subject->description,
            ],
            'round' => [
                'id' => $round->id,
                'name' => $round->name,
                'questions_to_serve' => $round->questions_to_serve,
                'duration_minutes' => $round->duration_minutes,
                'qualifiers_limit' => $round->qualifiers_limit,
                'opens_at' => $round->opens_at?->toIso8601String(),
                'closes_at' => $round->closes_at?->toIso8601String(),
                'question_count' => $round->questions()->where('is_active', true)->count(),
                'results_published_at' => $round->results_published_at?->toIso8601String(),
            ],
            'state' => $state,
        ]);
    }

    public function start(Request $request, OlympiadRound $round): RedirectResponse
    {
        $participant = $this->participant($request);
        $this->ensureRoundVisible($round);

        abort_unless($round->isOpen(), 403, 'Babak ini belum dibuka atau sudah ditutup.');

        $previous = $round->previousRound();

        if ($previous) {
            abort_unless($previous->results_published_at, 403, 'Hasil babak sebelumnya belum diumumkan panitia.');
            abort_unless($round->isQualifiedFor($participant), 403, 'Anda belum masuk daftar peserta yang lolos ke babak ini.');
        }

        $existing = OlympiadAttempt::query()
            ->where('round_id', $round->id)
            ->where('participant_id', $participant->id)
            ->first();

        if ($existing) {
            return redirect()->route(
                $existing->status === 'in_progress' ? 'cbt.attempt' : 'cbt.result',
                $existing->access_token
            );
        }

        $questionIds = $round->questions()->where('is_active', true)->pluck('id')->all();

        abort_if(count($questionIds) === 0, 403, 'Bank soal babak ini masih kosong.');

        if ($round->subject->shuffle_questions) {
            shuffle($questionIds);
        }

        $questionIds = array_slice($questionIds, 0, min($round->questions_to_serve, count($questionIds)));

        $attempt = DB::transaction(fn () => OlympiadAttempt::create([
            'subject_id' => $round->subject_id,
            'round_id' => $round->id,
            'participant_id' => $participant->id,
            'access_token' => Str::random(48),
            'question_order' => array_values($questionIds),
            'status' => 'in_progress',
            'started_at' => now(),
            'expires_at' => now()->addMinutes($round->duration_minutes),
            'total_questions' => count($questionIds),
        ]));

        return redirect()->route('cbt.attempt', $attempt->access_token);
    }

    public function attempt(Request $request, OlympiadAttempt $attempt): Response|RedirectResponse
    {
        $this->authorizeAttempt($request, $attempt);

        if ($attempt->status === 'in_progress' && $attempt->expires_at->isPast()) {
            $attempt->finalize();

            return redirect()->route('cbt.result', $attempt->access_token);
        }

        if ($attempt->status !== 'in_progress') {
            return redirect()->route('cbt.result', $attempt->access_token);
        }

        $questions = OlympiadQuestion::with('subject')
            ->whereIn('id', $attempt->question_order ?? [])
            ->get()
            ->keyBy('id');

        $items = collect($attempt->question_order ?? [])
            ->map(function ($id, $index) use ($questions, $attempt) {
                $question = $questions->get($id);

                if (! $question) {
                    return null;
                }

                return [
                    'no' => $index + 1,
                    'id' => $question->id,
                    'text' => $question->question_text,
                    'image' => $question->imageUrl(),
                    'options' => $question->optionsForAttempt($attempt->id),
                ];
            })
            ->filter()
            ->values();

        return Inertia::render('Cbt/Attempt', [
            'attempt' => [
                'token' => $attempt->access_token,
                'subject' => $attempt->subject->name,
                'round' => $attempt->round?->name,
                'participant' => $attempt->displayName(),
                'seconds_left' => $attempt->secondsLeft(),
                'total' => $items->count(),
            ],
            'questions' => $items,
            'answers' => $attempt->answers()->whereNotNull('choice')->pluck('choice', 'question_id'),
            'flags' => $attempt->answers()->where('is_flagged', true)->pluck('question_id'),
        ]);
    }

    public function answer(Request $request, OlympiadAttempt $attempt): JsonResponse
    {
        $this->authorizeAttempt($request, $attempt);

        abort_unless($attempt->isRunning(), 409, 'Waktu ujian sudah habis.');

        $data = $request->validate([
            'question_id' => ['required', 'integer'],
            'choice' => ['nullable', 'string', 'size:1'],
        ]);

        abort_unless(in_array($data['question_id'], $attempt->question_order ?? [], true), 422, 'Soal bukan bagian dari ujian ini.');

        $question = OlympiadQuestion::findOrFail($data['question_id']);
        $displayed = strtoupper((string) ($data['choice'] ?? ''));
        $original = $displayed ? $question->originalKeyForDisplayed($attempt->id, $displayed) : null;

        OlympiadAnswer::updateOrCreate(
            ['attempt_id' => $attempt->id, 'question_id' => $question->id],
            ['choice' => $original, 'is_correct' => null]
        );

        return response()->json([
            'saved' => true,
            'answered' => $attempt->answers()->whereNotNull('choice')->count(),
            'seconds_left' => $attempt->secondsLeft(),
        ]);
    }

    public function flag(Request $request, OlympiadAttempt $attempt): JsonResponse
    {
        $this->authorizeAttempt($request, $attempt);

        abort_unless($attempt->isRunning(), 409, 'Waktu ujian sudah habis.');

        $data = $request->validate([
            'question_id' => ['required', 'integer'],
            'flagged' => ['required', 'boolean'],
        ]);

        abort_unless(in_array($data['question_id'], $attempt->question_order ?? [], true), 422, 'Soal bukan bagian dari ujian ini.');

        OlympiadAnswer::updateOrCreate(
            ['attempt_id' => $attempt->id, 'question_id' => $data['question_id']],
            ['is_flagged' => $data['flagged']]
        );

        return response()->json([
            'saved' => true,
            'flagged' => $data['flagged'],
            'flagged_count' => $attempt->answers()->where('is_flagged', true)->count(),
        ]);
    }

    public function submit(Request $request, OlympiadAttempt $attempt): RedirectResponse
    {
        $this->authorizeAttempt($request, $attempt);

        $attempt->finalize();

        return redirect()->route('cbt.result', $attempt->access_token);
    }

    public function result(Request $request, OlympiadAttempt $attempt): Response|RedirectResponse
    {
        $this->authorizeAttempt($request, $attempt);

        if ($attempt->status === 'in_progress') {
            if ($attempt->expires_at->isPast()) {
                $attempt->finalize();
            } else {
                return redirect()->route('cbt.attempt', $attempt->access_token);
            }
        }

        $round = $attempt->round;
        $rank = null;

        if ($round?->results_published_at) {
            $row = $round->leaderboard()->firstWhere('participant_id', $attempt->participant_id);
            $rank = $row['rank'] ?? null;
        }

        // Kunci & pembahasan baru dibuka setelah babak ditutup atau hasil
        // diumumkan, supaya peserta yang selesai lebih awal tidak bisa
        // membocorkan jawaban ke peserta lain. Attempt tamu (uji) selalu dibuka.
        $reveal = $attempt->participant_id === null
            || (bool) $round?->results_published_at
            || ($round?->closes_at && $round->closes_at->isPast());

        $questions = OlympiadQuestion::whereIn('id', $attempt->question_order ?? [])->get()->keyBy('id');
        $answers = $attempt->answers()->get()->keyBy('question_id');

        $review = collect($attempt->question_order ?? [])->values()->map(function ($id, $index) use ($questions, $answers, $reveal) {
            $question = $questions->get($id);

            if (! $question) {
                return null;
            }

            $answer = $answers->get($id);

            return [
                'no' => $index + 1,
                'text' => $question->question_text,
                'image' => $question->imageUrl(),
                'chosen' => $answer?->choice,
                'correct' => $reveal ? $question->answer_key : null,
                'is_correct' => $reveal ? (bool) ($answer?->is_correct) : null,
                'options' => $question->optionList(),
            ];
        })->filter()->values();

        return Inertia::render('Cbt/Result', [
            'attempt' => [
                'token' => $attempt->access_token,
                'subject' => $attempt->subject->name,
                'round' => $round?->name,
                'participant' => $attempt->displayName(),
                'school' => $attempt->displaySchool(),
                'status' => $attempt->status,
                'score' => $attempt->score,
                'correct_count' => $attempt->correct_count,
                'total_questions' => $attempt->total_questions,
                'started_at' => $attempt->started_at?->toIso8601String(),
                'finished_at' => $attempt->finished_at?->toIso8601String(),
                'rank' => $rank,
                'results_published' => (bool) $round?->results_published_at,
                'is_guest' => $attempt->participant_id === null,
            ],
            'review' => $review,
            'reviewLocked' => ! $reveal,
        ]);
    }

    private function participant(Request $request): Participant
    {
        $participant = $request->attributes->get('cbt_participant');

        // Rute ujian/hasil sengaja di luar middleware peserta (agar attempt
        // tamu bisa dibuka), jadi sesi peserta dibaca ulang lewat resolver.
        if (! $participant instanceof Participant) {
            $participant = app(EnsureCbtParticipant::class)->resolve($request);
        }

        abort_unless($participant instanceof Participant, 403);

        return $participant;
    }

    private function ensureRoundVisible(OlympiadRound $round): void
    {
        $event = Event::current();

        $round->loadMissing('subject');

        abort_unless(
            $round->is_active && $round->subject?->is_active && (int) $round->subject->event_id === (int) $event?->id,
            404
        );
    }

    private function roundState(OlympiadRound $round, Participant $participant, ?OlympiadAttempt $attempt): string
    {
        if ($attempt) {
            if ($attempt->status === 'in_progress') {
                return $attempt->expires_at->isPast() ? 'selesai' : 'berjalan';
            }

            return 'selesai';
        }

        $previous = $round->previousRound();

        if ($previous && ! $previous->results_published_at) {
            return 'menunggu';
        }

        if ($previous && ! $round->isQualifiedFor($participant)) {
            return 'tidak-lolos';
        }

        if (! $round->isOpen()) {
            return match ($round->windowState()) {
                'belum' => 'belum',
                'tutup' => 'tutup',
                default => 'nonaktif',
            };
        }

        return 'siap';
    }

    private function authorizeAttempt(Request $request, OlympiadAttempt $attempt): void
    {
        // Attempt tamu (mode uji developer) tidak punya peserta; pemiliknya
        // dikenali dari token yang disimpan di sesi browser.
        if ($attempt->participant_id === null) {
            $tokens = (array) $request->session()->get(GuestTestController::SESSION_KEY, []);

            abort_unless(GuestTestController::allowed($request) && in_array($attempt->access_token, $tokens, true), 403);

            return;
        }

        $participant = $this->participant($request);

        abort_unless((int) $attempt->participant_id === (int) $participant->id, 403, 'Ujian ini bukan milik akun Anda.');
    }
}
