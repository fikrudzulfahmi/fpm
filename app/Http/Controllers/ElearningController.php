<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\OlympiadAnswer;
use App\Models\OlympiadAttempt;
use App\Models\OlympiadQuestion;
use App\Models\OlympiadSubject;
use App\Models\Registration;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Elearning olimpiade untuk akun sekolah dan tamu uji coba.
 *
 * Aturan ujian (mata pelajaran, jumlah soal, durasi, nilai lulus) berasal dari
 * baris OlympiadSubject yang dibuat panitia per edisi festival, sehingga
 * regulasi tiap tahun bisa berbeda tanpa ubah kode.
 */
class ElearningController extends Controller
{
    /** Kunci session untuk daftar token ujian tamu. */
    private const GUEST_SESSION_KEY = 'olympiad_guest_tokens';

    public function index(Request $request): Response
    {
        $event = Event::current();
        $user = $request->user();

        $subjects = OlympiadSubject::query()
            ->where('event_id', $event?->id)
            ->where('is_active', true)
            ->with('competition:id,name')
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();

        $attempts = OlympiadAttempt::query()
            ->where('user_id', $user->id)
            ->whereIn('subject_id', $subjects->pluck('id'))
            ->get()
            ->groupBy('subject_id');

        return Inertia::render('School/Elearning/Index', [
            'subjects' => $subjects->map(function (OlympiadSubject $subject) use ($attempts) {
                $mine = $attempts->get($subject->id, collect());

                return [
                    'id' => $subject->id,
                    'name' => $subject->name,
                    'description' => $subject->description,
                    'competition' => $subject->competition?->name,
                    'duration_minutes' => $subject->duration_minutes,
                    'questions_to_serve' => $subject->questions_to_serve,
                    'passing_score' => $subject->passing_score,
                    'max_attempts' => $subject->max_attempts,
                    'opens_at' => $subject->opens_at?->toIso8601String(),
                    'closes_at' => $subject->closes_at?->toIso8601String(),
                    'state' => $subject->windowState(),
                    'attempts_used' => $mine->count(),
                    'best_score' => $mine->max('score'),
                    'attempts' => $mine->map(fn (OlympiadAttempt $a) => [
                        'id' => $a->id,
                        'status' => $a->status,
                        'score' => $a->score,
                        'started_at' => $a->started_at?->toIso8601String(),
                        'finished_at' => $a->finished_at?->toIso8601String(),
                    ])->values(),
                ];
            }),
            'guest_enabled' => OlympiadSubject::query()
                ->where('event_id', $event?->id)
                ->where('is_active', true)
                ->whereNotNull('guest_code')
                ->exists(),
        ]);
    }

    public function show(Request $request, OlympiadSubject $subject): Response
    {
        $this->ensureSubjectInEvent($subject);
        $user = $request->user();

        return Inertia::render('School/Elearning/Show', [
            'subject' => [
                'id' => $subject->id,
                'name' => $subject->name,
                'description' => $subject->description,
                'competition' => $subject->competition?->name,
                'duration_minutes' => $subject->duration_minutes,
                'questions_to_serve' => $subject->questions_to_serve,
                'passing_score' => $subject->passing_score,
                'max_attempts' => $subject->max_attempts,
                'opens_at' => $subject->opens_at?->toIso8601String(),
                'closes_at' => $subject->closes_at?->toIso8601String(),
                'state' => $subject->windowState(),
                'question_count' => $subject->questions()->where('is_active', true)->count(),
            ],
            'participants' => $this->eligibleParticipants($request, $subject),
            'attempts' => OlympiadAttempt::query()
                ->where('subject_id', $subject->id)
                ->where('user_id', $user->id)
                ->latest('id')
                ->get()
                ->map(fn (OlympiadAttempt $a) => [
                    'id' => $a->id,
                    'token' => $a->access_token,
                    'status' => $a->status,
                    'score' => $a->score,
                    'correct_count' => $a->correct_count,
                    'total_questions' => $a->total_questions,
                    'started_at' => $a->started_at?->toIso8601String(),
                    'finished_at' => $a->finished_at?->toIso8601String(),
                    'participant' => $a->participant?->full_name,
                ]),
        ]);
    }

    public function start(Request $request, OlympiadSubject $subject): RedirectResponse
    {
        $this->ensureSubjectInEvent($subject);

        abort_unless($subject->isOpen(), 403, 'Ujian ini belum dibuka atau sudah ditutup.');

        $data = $request->validate([
            'participant_id' => ['nullable', 'integer'],
        ]);

        $user = $request->user();

        // Batas percobaan dihitung per akun sekolah, bukan per peserta, supaya
        // aturan "1 kali ujian" tetap berlaku saat satu sekolah mengirim
        // beberapa peserta dari cabang yang sama.
        $used = OlympiadAttempt::where('subject_id', $subject->id)
            ->where('user_id', $user->id)
            ->count();

        abort_if($used >= $subject->max_attempts, 403, 'Batas percobaan ujian untuk mapel ini sudah habis.');

        $participantId = $data['participant_id'] ?? null;

        if ($participantId) {
            $allowed = $this->eligibleParticipants($request, $subject)->pluck('id');
            abort_unless($allowed->contains($participantId), 403, 'Peserta tidak terdaftar pada cabang lomba mapel ini.');
        }

        $attempt = $this->createAttempt($subject, [
            'user_id' => $user->id,
            'participant_id' => $participantId,
        ]);

        return redirect()->route('elearning.attempt', $attempt->access_token);
    }

    public function attempt(Request $request, OlympiadAttempt $attempt): Response|RedirectResponse
    {
        $this->authorizeAttempt($request, $attempt);

        if ($attempt->status === 'in_progress' && $attempt->expires_at->isPast()) {
            $attempt->finalize();

            return redirect()->route('elearning.result', $attempt->access_token);
        }

        if ($attempt->status !== 'in_progress') {
            return redirect()->route('elearning.result', $attempt->access_token);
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
                    'options' => $question->optionsForAttempt($attempt->id),
                ];
            })
            ->filter()
            ->values();

        $answers = $attempt->answers()->pluck('choice', 'question_id');

        return Inertia::render('School/Elearning/Attempt', [
            'attempt' => [
                'token' => $attempt->access_token,
                'subject' => $attempt->subject->name,
                'participant' => $attempt->displayName(),
                'seconds_left' => $attempt->secondsLeft(),
                'total' => $items->count(),
            ],
            'questions' => $items,
            'answers' => $answers,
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

    public function submit(Request $request, OlympiadAttempt $attempt): RedirectResponse
    {
        $this->authorizeAttempt($request, $attempt);

        $attempt->finalize();

        return redirect()->route('elearning.result', $attempt->access_token);
    }

    public function result(Request $request, OlympiadAttempt $attempt): Response
    {
        $this->authorizeAttempt($request, $attempt);

        if ($attempt->status === 'in_progress') {
            if ($attempt->expires_at->isPast()) {
                $attempt->finalize();
            } else {
                return redirect()->route('elearning.attempt', $attempt->access_token);
            }
        }

        $questions = OlympiadQuestion::whereIn('id', $attempt->question_order ?? [])->get()->keyBy('id');
        $answers = $attempt->answers()->get()->keyBy('question_id');

        $review = collect($attempt->question_order ?? [])->values()->map(function ($id, $index) use ($questions, $answers) {
            $question = $questions->get($id);

            if (! $question) {
                return null;
            }

            $answer = $answers->get($id);

            return [
                'no' => $index + 1,
                'text' => $question->question_text,
                'chosen' => $answer?->choice,
                'correct' => $question->answer_key,
                'is_correct' => (bool) ($answer?->is_correct),
                'options' => $question->optionList(),
            ];
        })->filter()->values();

        return Inertia::render('School/Elearning/Result', [
            'attempt' => [
                'token' => $attempt->access_token,
                'subject' => $attempt->subject->name,
                'participant' => $attempt->displayName(),
                'school' => $attempt->displaySchool(),
                'status' => $attempt->status,
                'score' => $attempt->score,
                'correct_count' => $attempt->correct_count,
                'total_questions' => $attempt->total_questions,
                'passing_score' => $attempt->subject->passing_score,
                'passed' => $attempt->score >= $attempt->subject->passing_score,
                'started_at' => $attempt->started_at?->toIso8601String(),
                'finished_at' => $attempt->finished_at?->toIso8601String(),
            ],
            'review' => $review,
        ]);
    }

    public function guestForm(): Response
    {
        $event = Event::current();

        return Inertia::render('Elearning/Guest', [
            'subjects' => OlympiadSubject::query()
                ->where('event_id', $event?->id)
                ->where('is_active', true)
                ->whereNotNull('guest_code')
                ->orderBy('sort_order')
                ->get(['id', 'name', 'duration_minutes', 'questions_to_serve']),
        ]);
    }

    public function guestStart(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'guest_code' => ['required', 'string', 'max:32'],
            'name' => ['required', 'string', 'max:100'],
            'school' => ['required', 'string', 'max:150'],
        ]);

        $event = Event::current();

        $subject = OlympiadSubject::query()
            ->where('event_id', $event?->id)
            ->where('is_active', true)
            ->where('guest_code', strtoupper(trim($data['guest_code'])))
            ->first();

        if (! $subject) {
            return back()->withErrors(['guest_code' => 'Kode uji coba tidak dikenali.']);
        }

        abort_unless($subject->isOpen(), 403, 'Ujian ini belum dibuka atau sudah ditutup.');

        $attempt = $this->createAttempt($subject, [
            'user_id' => null,
            'guest_name' => $data['name'],
            'guest_school' => $data['school'],
        ]);

        $tokens = $request->session()->get(self::GUEST_SESSION_KEY, []);
        $tokens[] = $attempt->access_token;
        $request->session()->put(self::GUEST_SESSION_KEY, array_slice(array_unique($tokens), -20));

        return redirect()->route('elearning.attempt', $attempt->access_token);
    }

    /**
     * @param  array<string, mixed>  $identity
     */
    private function createAttempt(OlympiadSubject $subject, array $identity): OlympiadAttempt
    {
        $questionIds = $subject->questions()
            ->where('is_active', true)
            ->pluck('id')
            ->all();

        abort_if(count($questionIds) === 0, 403, 'Bank soal mapel ini masih kosong.');

        if ($subject->shuffle_questions) {
            shuffle($questionIds);
        }

        $questionIds = array_slice($questionIds, 0, min($subject->questions_to_serve, count($questionIds)));

        return DB::transaction(fn () => OlympiadAttempt::create([
            ...$identity,
            'subject_id' => $subject->id,
            'access_token' => Str::random(48),
            'question_order' => array_values($questionIds),
            'status' => 'in_progress',
            'started_at' => now(),
            'expires_at' => now()->addMinutes($subject->duration_minutes),
            'total_questions' => count($questionIds),
        ]));
    }

    /**
     * Peserta yang boleh mengikuti mapel: peserta dari pendaftaran yang sudah
     * disetujui. Bila mapel ditautkan ke cabang lomba, hanya cabang itu.
     *
     * @return \Illuminate\Support\Collection<int, array<string, mixed>>
     */
    private function eligibleParticipants(Request $request, OlympiadSubject $subject)
    {
        $user = $request->user();

        if (! $user?->school_id) {
            return collect();
        }

        $registrations = Registration::query()
            ->where('school_id', $user->school_id)
            ->where('status', 'approved')
            ->when($subject->competition_id, fn ($q) => $q->where('competition_id', $subject->competition_id))
            ->with(['participants:id,registration_id,full_name,nisn', 'competition:id,name'])
            ->get();

        return $registrations->flatMap(fn (Registration $registration) => $registration->participants->map(fn ($participant) => [
            'id' => $participant->id,
            'full_name' => $participant->full_name,
            'nisn' => $participant->nisn,
            'competition' => $registration->competition?->name,
            'registration_id' => $registration->id,
        ]))->values();
    }

    private function ensureSubjectInEvent(OlympiadSubject $subject): void
    {
        $event = Event::current();

        abort_unless($event && (int) $subject->event_id === (int) $event->id && $subject->is_active, 404);
    }

    private function authorizeAttempt(Request $request, OlympiadAttempt $attempt): void
    {
        $user = $request->user();

        if ($user) {
            abort_unless((int) $attempt->user_id === (int) $user->id, 403, 'Ujian ini bukan milik akun Anda.');

            return;
        }

        $tokens = $request->session()->get(self::GUEST_SESSION_KEY, []);
        abort_unless(in_array($attempt->access_token, $tokens, true), 403, 'Sesi ujian tamu tidak ditemukan. Masukkan kode uji coba lagi.');
    }
}
