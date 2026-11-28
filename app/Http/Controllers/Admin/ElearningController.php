<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Competition;
use App\Models\Event;
use App\Models\OlympiadAttempt;
use App\Models\OlympiadQuestion;
use App\Models\OlympiadSubject;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Panel panitia untuk elearning olimpiade: mata pelajaran per edisi, bank soal,
 * dan rekap hasil ujian.
 */
class ElearningController extends Controller
{
    public function index(Request $request): Response
    {
        $event = Event::current();

        $subjects = OlympiadSubject::query()
            ->where('event_id', $event?->id)
            ->with('competition:id,name')
            ->withCount(['questions', 'attempts'])
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get()
            ->map(fn (OlympiadSubject $subject) => [
                'id' => $subject->id,
                'name' => $subject->name,
                'slug' => $subject->slug,
                'description' => $subject->description,
                'competition_id' => $subject->competition_id,
                'competition' => $subject->competition?->name,
                'duration_minutes' => $subject->duration_minutes,
                'questions_to_serve' => $subject->questions_to_serve,
                'passing_score' => $subject->passing_score,
                'max_attempts' => $subject->max_attempts,
                'shuffle_questions' => $subject->shuffle_questions,
                'shuffle_options' => $subject->shuffle_options,
                'opens_at' => $subject->opens_at?->format('Y-m-d\TH:i'),
                'closes_at' => $subject->closes_at?->format('Y-m-d\TH:i'),
                'guest_code' => $subject->guest_code,
                'is_active' => $subject->is_active,
                'sort_order' => $subject->sort_order,
                'questions_count' => $subject->questions_count,
                'attempts_count' => $subject->attempts_count,
                'state' => $subject->windowState(),
            ]);

        return Inertia::render('Admin/Elearning/Index', [
            'subjects' => $subjects,
            'competitions' => Competition::query()
                ->where('event_id', $event?->id)
                ->orderBy('name')
                ->get(['id', 'name']),
            'event' => $event ? ['id' => $event->id, 'event_name' => $event->event_name, 'year' => $event->year] : null,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $event = Event::current();
        abort_unless($event, 404, 'Belum ada event aktif.');

        $data = $this->validated($request);

        OlympiadSubject::create([
            ...$data,
            'event_id' => $event->id,
            'slug' => OlympiadSubject::uniqueSlug($event->id, $data['name']),
        ]);

        return back()->with('success', 'Mata pelajaran olimpiade ditambahkan.');
    }

    public function update(Request $request, OlympiadSubject $subject): RedirectResponse
    {
        $data = $this->validated($request);

        if ($data['name'] !== $subject->name) {
            $data['slug'] = OlympiadSubject::uniqueSlug($subject->event_id, $data['name'], $subject->id);
        }

        $subject->update($data);

        return back()->with('success', 'Aturan mapel diperbarui.');
    }

    public function destroy(OlympiadSubject $subject): RedirectResponse
    {
        // Bank soal & percobaan ujian ikut terhapus lewat cascade; beri tahu
        // panitia berapa data yang hilang lewat pesan.
        $questions = $subject->questions()->count();
        $attempts = $subject->attempts()->count();
        $subject->delete();

        return back()->with('success', "Mapel dihapus bersama {$questions} soal dan {$attempts} percobaan ujian.");
    }

    public function questions(OlympiadSubject $subject): Response
    {
        return Inertia::render('Admin/Elearning/Questions', [
            'subject' => [
                'id' => $subject->id,
                'name' => $subject->name,
                'questions_to_serve' => $subject->questions_to_serve,
                'duration_minutes' => $subject->duration_minutes,
            ],
            'questions' => $subject->questions()
                ->orderBy('id')
                ->get()
                ->map(fn (OlympiadQuestion $question) => [
                    'id' => $question->id,
                    'question_text' => $question->question_text,
                    'options' => $question->optionList(),
                    'answer_key' => $question->answer_key,
                    'explanation' => $question->explanation,
                    'is_active' => $question->is_active,
                ]),
        ]);
    }

    public function storeQuestion(Request $request, OlympiadSubject $subject): RedirectResponse
    {
        $subject->questions()->create($this->validatedQuestion($request));

        return back()->with('success', 'Soal ditambahkan.');
    }

    public function updateQuestion(Request $request, OlympiadQuestion $question): RedirectResponse
    {
        $question->update($this->validatedQuestion($request));

        return back()->with('success', 'Soal diperbarui.');
    }

    public function destroyQuestion(OlympiadQuestion $question): RedirectResponse
    {
        $question->delete();

        return back()->with('success', 'Soal dihapus.');
    }

    /**
     * Impor massal dari teks. Format tiap soal dipisah baris kosong:
     *
     *   Pertanyaan...
     *   A. opsi
     *   B. opsi
     *   C. opsi
     *   D. opsi
     *   Kunci: C
     *   Pembahasan: ... (opsional)
     */
    public function import(Request $request, OlympiadSubject $subject): RedirectResponse
    {
        $data = $request->validate([
            'text' => ['required', 'string', 'max:200000'],
        ]);

        $blocks = preg_split('/\n\s*\n/', trim($data['text']));
        $created = 0;
        $failed = [];

        DB::transaction(function () use ($blocks, $subject, &$created, &$failed) {
            foreach ($blocks as $index => $block) {
                $lines = array_values(array_filter(array_map('trim', explode("\n", $block)), fn ($line) => $line !== ''));

                if (count($lines) < 5) {
                    $failed[] = 'Blok '.($index + 1).': kurang dari 1 pertanyaan + 4 opsi';

                    continue;
                }

                $text = array_shift($lines);
                $options = [];
                $answer = null;
                $explanation = null;

                foreach ($lines as $line) {
                    if (preg_match('/^([A-Ea-e])[\.\)]\s*(.+)$/u', $line, $m)) {
                        $options[strtoupper($m[1])] = trim($m[2]);
                    } elseif (preg_match('/^(kunci|jawaban)\s*[:\-]\s*([A-Ea-e])/iu', $line, $m)) {
                        $answer = strtoupper($m[2]);
                    } elseif (preg_match('/^(pembahasan)\s*[:\-]\s*(.+)$/iu', $line, $m)) {
                        $explanation = trim($m[2]);
                    }
                }

                if (count($options) < 4 || ! $answer || ! isset($options[$answer])) {
                    $failed[] = 'Blok '.($index + 1).': opsi/kunci tidak lengkap';

                    continue;
                }

                $subject->questions()->create([
                    'question_text' => $text,
                    'options' => $options,
                    'answer_key' => $answer,
                    'explanation' => $explanation,
                    'is_active' => true,
                ]);
                $created++;
            }
        });

        $message = "{$created} soal diimpor.";

        if ($failed) {
            return back()->with('success', $message)->with('error', 'Sebagian gagal: '.implode('; ', array_slice($failed, 0, 3)));
        }

        return back()->with('success', $message);
    }

    public function results(Request $request): Response
    {
        $event = Event::current();
        $subjectId = $request->integer('subject_id') ?: null;

        $subjects = OlympiadSubject::query()
            ->where('event_id', $event?->id)
            ->orderBy('name')
            ->get(['id', 'name']);

        $attempts = OlympiadAttempt::query()
            ->with(['subject:id,name,passing_score', 'participant:id,full_name,nisn', 'user:id,name', 'participant.registration.school:id,school_name'])
            ->when($subjectId, fn ($q) => $q->where('subject_id', $subjectId))
            ->whereIn('subject_id', $subjects->pluck('id'))
            ->latest('id')
            ->limit(500)
            ->get()
            ->map(fn (OlympiadAttempt $attempt) => [
                'id' => $attempt->id,
                'subject' => $attempt->subject?->name,
                'participant' => $attempt->displayName(),
                'school' => $attempt->displaySchool(),
                'is_guest' => $attempt->isGuest(),
                'status' => $attempt->status,
                'score' => $attempt->score,
                'correct_count' => $attempt->correct_count,
                'total_questions' => $attempt->total_questions,
                'passed' => $attempt->score >= ($attempt->subject?->passing_score ?? 0),
                'started_at' => $attempt->started_at?->toIso8601String(),
                'finished_at' => $attempt->finished_at?->toIso8601String(),
            ]);

        return Inertia::render('Admin/Elearning/Results', [
            'subjects' => $subjects,
            'attempts' => $attempts,
            'filter' => ['subject_id' => $subjectId],
        ]);
    }

    public function export(Request $request): StreamedResponse
    {
        $event = Event::current();
        $subjectId = $request->integer('subject_id') ?: null;

        $rows = OlympiadAttempt::query()
            ->with(['subject:id,name,passing_score', 'participant:id,full_name,nisn', 'user:id,name', 'participant.registration.school:id,school_name'])
            ->when($subjectId, fn ($q) => $q->where('subject_id', $subjectId))
            ->whereIn('subject_id', OlympiadSubject::where('event_id', $event?->id)->pluck('id'))
            ->orderBy('subject_id')
            ->orderByDesc('score')
            ->get();

        $filename = 'hasil-elearning-fpm-'.($event?->year ?? date('Y')).'.csv';

        return response()->streamDownload(function () use ($rows) {
            $out = fopen('php://output', 'w');
            fputcsv($out, ['Mapel', 'Peserta', 'Sekolah', 'Status', 'Benar', 'Total Soal', 'Nilai', 'Lulus', 'Mulai', 'Selesai']);

            foreach ($rows as $row) {
                fputcsv($out, [
                    $row->subject?->name,
                    $row->displayName(),
                    $row->displaySchool(),
                    $row->status,
                    $row->correct_count,
                    $row->total_questions,
                    $row->score,
                    $row->score >= ($row->subject?->passing_score ?? 0) ? 'ya' : 'tidak',
                    $row->started_at?->format('Y-m-d H:i'),
                    $row->finished_at?->format('Y-m-d H:i'),
                ]);
            }

            fclose($out);
        }, $filename, ['Content-Type' => 'text/csv']);
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request): array
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'competition_id' => ['nullable', 'integer', 'exists:competitions,id'],
            'description' => ['nullable', 'string', 'max:2000'],
            'duration_minutes' => ['required', 'integer', 'min:5', 'max:300'],
            'questions_to_serve' => ['required', 'integer', 'min:1', 'max:200'],
            'passing_score' => ['required', 'integer', 'min:0', 'max:100'],
            'max_attempts' => ['required', 'integer', 'min:1', 'max:10'],
            'shuffle_questions' => ['boolean'],
            'shuffle_options' => ['boolean'],
            'opens_at' => ['nullable', 'date'],
            'closes_at' => ['nullable', 'date', 'after_or_equal:opens_at'],
            'guest_code' => ['nullable', 'string', 'max:32'],
            'is_active' => ['boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:999'],
        ]);

        $data['guest_code'] = $data['guest_code'] ? Str::upper(trim($data['guest_code'])) : null;
        $data['sort_order'] = $data['sort_order'] ?? 0;

        return $data;
    }

    /**
     * @return array<string, mixed>
     */
    private function validatedQuestion(Request $request): array
    {
        $data = $request->validate([
            'question_text' => ['required', 'string', 'max:5000'],
            'options' => ['required', 'array', 'min:4', 'max:5'],
            'options.*' => ['nullable', 'string', 'max:1000'],
            'answer_key' => ['required', 'string', 'size:1', 'in:A,B,C,D,E'],
            'explanation' => ['nullable', 'string', 'max:2000'],
            'is_active' => ['boolean'],
        ]);

        $options = collect($data['options'])
            ->filter(fn ($text, $key) => filled($text))
            ->mapWithKeys(fn ($text, $key) => [strtoupper($key) => trim($text)])
            ->sortKeys()
            ->all();

        abort_unless(isset($options[strtoupper($data['answer_key'])]), 422, 'Kunci jawaban tidak ada di opsi.');

        return [
            'question_text' => $data['question_text'],
            'options' => $options,
            'answer_key' => strtoupper($data['answer_key']),
            'explanation' => $data['explanation'] ?? null,
            'is_active' => $data['is_active'] ?? true,
        ];
    }
}
