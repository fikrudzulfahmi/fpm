<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Competition;
use App\Models\Event;
use App\Models\OlympiadAttempt;
use App\Models\OlympiadQuestion;
use App\Models\OlympiadRound;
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
            ->with(['competition:id,name', 'rounds' => fn ($q) => $q->ordered()])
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
                'rounds' => $subject->rounds->map(fn (OlympiadRound $round) => [
                    'id' => $round->id,
                    'name' => $round->name,
                    'sort_order' => $round->sort_order,
                    'questions_to_serve' => $round->questions_to_serve,
                    'duration_minutes' => $round->duration_minutes,
                    'qualifiers_limit' => $round->qualifiers_limit,
                    'is_active' => $round->is_active,
                    'results_published_at' => $round->results_published_at?->toIso8601String(),
                ])->values(),
                'rounds_count' => $subject->rounds->count(),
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
        $rounds = $subject->rounds()->ordered()->get();

        return Inertia::render('Admin/Elearning/Questions', [
            'subject' => [
                'id' => $subject->id,
                'name' => $subject->name,
                'questions_to_serve' => $subject->questions_to_serve,
                'duration_minutes' => $subject->duration_minutes,
            ],
            'rounds' => $rounds->map(fn (OlympiadRound $round) => [
                'id' => $round->id,
                'name' => $round->name,
                'questions_to_serve' => $round->questions_to_serve,
                'duration_minutes' => $round->duration_minutes,
                'question_count' => $round->questions()->count(),
            ])->values(),
            'questions' => $subject->questions()
                ->orderBy('id')
                ->get()
                ->map(fn (OlympiadQuestion $question) => [
                    'id' => $question->id,
                    'round_id' => $question->round_id,
                    'question_text' => $question->question_text,
                    'image_path' => $question->image_path,
                    'image_url' => $question->imageUrl(),
                    'options' => $question->optionList(),
                    'answer_key' => $question->answer_key,
                    'explanation' => $question->explanation,
                    'is_active' => $question->is_active,
                ]),
        ]);
    }

    public function storeQuestion(Request $request, OlympiadSubject $subject): RedirectResponse
    {
        $data = $this->validatedQuestion($request);
        $this->ensureRoundBelongs($data['round_id'] ?? null, $subject->id);

        $data['image_path'] = $this->storeQuestionImage($request);

        $subject->questions()->create($data);

        return back()->with('success', 'Soal ditambahkan.');
    }

    public function updateQuestion(Request $request, OlympiadQuestion $question): RedirectResponse
    {
        $data = $this->validatedQuestion($request);
        $this->ensureRoundBelongs($data['round_id'] ?? null, $question->subject_id);

        $data['image_path'] = $this->storeQuestionImage($request, $question->image_path);

        $question->update($data);

        return back()->with('success', 'Soal diperbarui.');
    }

    private function ensureRoundBelongs(?int $roundId, int $subjectId): void
    {
        if (! $roundId) {
            return;
        }

        abort_unless(OlympiadRound::where('id', $roundId)->where('subject_id', $subjectId)->exists(), 422, 'Babak tidak sesuai dengan mapel soal.');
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
            'round_id' => ['nullable', 'integer', 'exists:olympiad_rounds,id'],
        ]);

        $roundId = $data['round_id'] ?? null;
        $this->ensureRoundBelongs($roundId, $subject->id);

        $blocks = preg_split('/\n\s*\n/', trim($data['text']));
        $created = 0;
        $failed = [];

        DB::transaction(function () use ($blocks, $subject, $roundId, &$created, &$failed) {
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
                    'round_id' => $roundId,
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


    /**
     * Template CSV bank soal: panitia menyiapkan soal di spreadsheet, lalu impor
     * sekaligus. Pemisah titik koma supaya Excel regional Indonesia membuka rapi.
     */
    public function questionTemplate(): StreamedResponse
    {
        $header = ['mapel', 'babak', 'pertanyaan', 'opsi_a', 'opsi_b', 'opsi_c', 'opsi_d', 'opsi_e', 'kunci', 'pembahasan'];
        $rows = [
            ['IPA', 'Penyisihan', 'Zat yang mempercepat reaksi tanpa ikut bereaksi disebut ...', 'Katalis', 'Inhibitor', 'Pelarut', 'Senyawa', '', 'A', 'Katalis mempercepat reaksi tanpa terpakai.'],
            ['IPA', 'Final', 'Planet terdekat dengan matahari adalah ...', 'Venus', 'Merkurius', 'Bumi', 'Mars', '', 'B', ''],
        ];

        return response()->streamDownload(function () use ($header, $rows) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, $header, ';');
            foreach ($rows as $row) {
                fputcsv($out, $row, ';');
            }
            fclose($out);
        }, 'template-bank-soal-fpm.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    /**
     * Unduh bank soal satu mapel dalam format yang sama dengan template impor.
     */
    public function exportQuestions(OlympiadSubject $subject): StreamedResponse
    {
        $subject->load('rounds');
        $roundNames = $subject->rounds->pluck('name', 'id');
        $header = ['mapel', 'babak', 'pertanyaan', 'opsi_a', 'opsi_b', 'opsi_c', 'opsi_d', 'opsi_e', 'kunci', 'pembahasan'];
        $questions = $subject->questions()->orderBy('id')->get();
        $subjectName = $subject->name;

        return response()->streamDownload(function () use ($subjectName, $roundNames, $header, $questions) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, $header, ';');
            foreach ($questions as $question) {
                $options = $question->options ?? [];
                $row = [
                    $subjectName,
                    $roundNames[$question->round_id] ?? '',
                    $question->question_text,
                    $options['A'] ?? '',
                    $options['B'] ?? '',
                    $options['C'] ?? '',
                    $options['D'] ?? '',
                    $options['E'] ?? '',
                    $question->answer_key,
                    $question->explanation ?? '',
                ];
                fputcsv($out, $row, ';');
            }
            fclose($out);
        }, 'bank-soal-'.Str::slug($subjectName).'.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    /**
     * Impor bank soal dari berkas CSV (kolom sama dengan template). Kolom "babak"
     * boleh kosong bila panitia memilih babak tujuan di form.
     */
    public function importFile(Request $request, OlympiadSubject $subject): RedirectResponse
    {
        $data = $request->validate([
            'file' => ['required', 'file', 'mimes:csv,txt', 'max:5120'],
            'round_id' => ['nullable', 'integer', 'exists:olympiad_rounds,id'],
        ]);

        $defaultRoundId = isset($data['round_id']) && $data['round_id'] !== null ? (int) $data['round_id'] : null;
        $this->ensureRoundBelongs($defaultRoundId, $subject->id);

        $content = (string) file_get_contents($data['file']->getRealPath());
        $content = preg_replace('/^\xEF\xBB\xBF/', '', $content);
        $lines = array_values(array_filter(preg_split('/\r\n|\r|\n/', trim($content)), fn ($line) => trim($line) !== ''));

        if (count($lines) < 2) {
            return back()->with('error', 'Berkas kosong. Unduh template lalu isi minimal satu soal.');
        }

        $delimiter = $this->detectDelimiter($lines[0]);
        $header = array_map(fn ($cell) => $this->normalizeHeader($cell), str_getcsv($lines[0], $delimiter));
        $index = array_flip($header);

        foreach (['pertanyaan', 'kunci'] as $required) {
            if (! isset($index[$required])) {
                return back()->with('error', 'Kolom "'.$required.'" tidak ditemukan. Pakai template terbaru.');
            }
        }

        $roundMap = $subject->rounds()->get()->keyBy(fn (OlympiadRound $round) => Str::slug($round->name));
        $created = 0;
        $failed = [];

        DB::transaction(function () use ($lines, $delimiter, $index, $subject, $roundMap, $defaultRoundId, &$created, &$failed) {
            foreach (array_slice($lines, 1) as $offset => $line) {
                $rowNumber = $offset + 2;
                $cells = str_getcsv($line, $delimiter);
                $value = function (string $key) use ($cells, $index): string {
                    $position = $index[$key] ?? null;

                    return $position === null ? '' : trim((string) ($cells[$position] ?? ''));
                };

                $text = $value('pertanyaan');
                $answer = strtoupper($value('kunci'));

                if ($text === '' || ! preg_match('/^[A-E]$/', $answer)) {
                    $failed[] = 'Baris '.$rowNumber.': pertanyaan atau kunci tidak valid';

                    continue;
                }

                $options = [];
                foreach (['a', 'b', 'c', 'd', 'e'] as $letter) {
                    $option = $value('opsi_'.$letter);
                    if ($option !== '') {
                        $options[strtoupper($letter)] = $option;
                    }
                }

                if (count($options) < 4 || ! isset($options[$answer])) {
                    $failed[] = 'Baris '.$rowNumber.': opsi minimal A-D dan kunci harus salah satu opsi';

                    continue;
                }

                $roundId = $defaultRoundId;
                $roundName = $value('babak');
                if ($roundName !== '' && ! $roundId) {
                    $round = $roundMap->get(Str::slug($roundName));
                    if (! $round) {
                        $failed[] = 'Baris '.$rowNumber.': babak "'.$roundName.'" belum ada di mapel ini';

                        continue;
                    }
                    $roundId = $round->id;
                }

                $subject->questions()->create([
                    'round_id' => $roundId,
                    'question_text' => $text,
                    'options' => $options,
                    'answer_key' => $answer,
                    'explanation' => $value('pembahasan') ?: null,
                    'is_active' => true,
                ]);
                $created++;
            }
        });

        $message = $created.' soal diimpor dari berkas.';
        if ($failed) {
            return back()->with('success', $message)
                ->with('error', 'Sebagian gagal: '.implode('; ', array_slice($failed, 0, 3)));
        }

        return back()->with('success', $message);
    }

    /**
     * Pindahkan banyak soal ke satu babak sekaligus (hindari pilih satu per satu).
     */
    public function assignRound(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'question_ids' => ['required', 'array', 'min:1'],
            'question_ids.*' => ['integer', 'exists:olympiad_questions,id'],
            'round_id' => ['nullable', 'integer', 'exists:olympiad_rounds,id'],
        ]);

        $roundId = $data['round_id'] ?? null;
        $questions = OlympiadQuestion::whereIn('id', $data['question_ids'])->get();

        if ($roundId) {
            $round = OlympiadRound::findOrFail($roundId);
            foreach ($questions as $question) {
                abort_unless($question->subject_id === $round->subject_id, 422, 'Soal dan babak harus dari mapel yang sama.');
            }
        }

        OlympiadQuestion::whereIn('id', $questions->pluck('id'))->update(['round_id' => $roundId]);

        return back()->with('success', $questions->count().' soal diperbarui babaknya.');
    }

    /**
     * Buat babak standar (Penyisihan + Final) untuk mapel yang belum punya babak.
     */
    public function bulkRounds(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'subject_ids' => ['nullable', 'array'],
            'subject_ids.*' => ['integer', 'exists:olympiad_subjects,id'],
        ]);

        $query = OlympiadSubject::query();
        if (! empty($data['subject_ids'])) {
            $query->whereIn('id', $data['subject_ids']);
        }

        $created = 0;
        $skipped = 0;

        foreach ($query->get() as $subject) {
            if ($subject->rounds()->exists()) {
                $skipped++;

                continue;
            }

            foreach ([
                ['Penyisihan', 'penyisihan', 1, null],
                ['Final', 'final', 2, 20],
            ] as [$name, $slug, $order, $qualifiers]) {
                OlympiadRound::create([
                    'subject_id' => $subject->id,
                    'name' => $name,
                    'slug' => $slug,
                    'sort_order' => $order,
                    'questions_to_serve' => 100,
                    'duration_minutes' => 120,
                    'qualifiers_limit' => $qualifiers,
                    'is_active' => true,
                ]);
                $created++;
            }
        }

        if ($created === 0) {
            return back()->with('error', 'Semua mapel sudah punya babak. Tidak ada yang dibuat.');
        }

        return back()->with('success', $created.' babak dibuat'.($skipped ? ' · '.$skipped.' mapel dilewati karena sudah punya babak' : '').'.');
    }

    private function detectDelimiter(string $headerLine): string
    {
        $candidates = [';' => 0, ',' => 0, "\t" => 0];
        foreach (array_keys($candidates) as $delimiter) {
            $candidates[$delimiter] = substr_count($headerLine, $delimiter);
        }
        arsort($candidates);

        return (string) array_key_first($candidates);
    }

    private function normalizeHeader(string $cell): string
    {
        $value = Str::slug(trim(str_replace(["\xEF\xBB\xBF"], '', $cell)), '_');

        return match ($value) {
            'soal', 'pertanyaan_soal' => 'pertanyaan',
            'jawaban', 'kunci_jawaban' => 'kunci',
            'penjelasan', 'pembahasan_soal' => 'pembahasan',
            'a', 'pilihan_a', 'opsi_a' => 'opsi_a',
            'b', 'pilihan_b', 'opsi_b' => 'opsi_b',
            'c', 'pilihan_c', 'opsi_c' => 'opsi_c',
            'd', 'pilihan_d', 'opsi_d' => 'opsi_d',
            'e', 'pilihan_e', 'opsi_e' => 'opsi_e',
            default => $value,
        };
    }


    /**
     * Kelola babak olimpiade (penyisihan, final, dst.) + peringkat.
     */
    public function rounds(OlympiadSubject $subject): Response
    {
        $rounds = $subject->rounds()->ordered()->get();

        return Inertia::render('Admin/Elearning/Rounds', [
            'subject' => [
                'id' => $subject->id,
                'name' => $subject->name,
                'questions_to_serve' => $subject->questions_to_serve,
                'duration_minutes' => $subject->duration_minutes,
            ],
            'rounds' => $rounds->map(function (OlympiadRound $round) {
                return [
                    'id' => $round->id,
                    'name' => $round->name,
                    'sort_order' => $round->sort_order,
                    'questions_to_serve' => $round->questions_to_serve,
                    'duration_minutes' => $round->duration_minutes,
                    'qualifiers_limit' => $round->qualifiers_limit,
                    'opens_at' => $round->opens_at?->format('Y-m-d\TH:i'),
                    'closes_at' => $round->closes_at?->format('Y-m-d\TH:i'),
                    'is_active' => $round->is_active,
                    'results_published_at' => $round->results_published_at?->toIso8601String(),
                    'question_count' => $round->questions()->count(),
                    'attempts_count' => $round->attempts()->count(),
                    'finished_count' => $round->attempts()->whereIn('status', ['submitted', 'expired'])->count(),
                    'board' => $round->leaderboard()->take(50)->values(),
                ];
            })->values(),
            'participants_count' => $subject->competition_id
                ? \App\Models\Registration::query()
                    ->where('competition_id', $subject->competition_id)
                    ->where('status', 'approved')
                    ->withCount('participants')
                    ->get()
                    ->sum('participants_count')
                : 0,
        ]);
    }

    public function storeRound(Request $request, OlympiadSubject $subject): RedirectResponse
    {
        $data = $this->validatedRound($request);

        $round = new OlympiadRound($data);
        $round->subject_id = $subject->id;
        $round->slug = $round->uniqueSlug($data['name']);
        $round->save();

        return back()->with('success', 'Babak ditambahkan.');
    }

    public function updateRound(Request $request, OlympiadRound $round): RedirectResponse
    {
        $data = $this->validatedRound($request);

        if ($data['name'] !== $round->name) {
            $data['slug'] = $round->uniqueSlug($data['name'], $round->id);
        }

        $round->update($data);

        return back()->with('success', 'Babak diperbarui.');
    }

    public function destroyRound(OlympiadRound $round): RedirectResponse
    {
        $questions = $round->questions()->count();
        $attempts = $round->attempts()->count();
        $round->delete();

        return back()->with('success', "Babak dihapus. {$attempts} percobaan ujian terhapus, {$questions} soal tetap di bank soal tanpa babak.");
    }

    /**
     * Umumkan hasil babak: membuka babak berikutnya dan menampilkan peringkat
     * ke peserta. Bisa dibatalkan (unpublish) bila panitia perlu koreksi.
     */
    public function publishRound(Request $request, OlympiadRound $round): RedirectResponse
    {
        $publish = $request->boolean('publish', true);

        if ($publish) {
            $finished = $round->attempts()->whereIn('status', ['submitted', 'expired'])->count();
            abort_if($finished === 0, 422, 'Belum ada peserta yang menyelesaikan babak ini.');
        }

        $round->update(['results_published_at' => $publish ? now() : null]);

        return back()->with('success', $publish
            ? 'Hasil babak diumumkan. Peserta yang lolos bisa mengerjakan babak berikutnya.'
            : 'Pengumuman hasil dibatalkan.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validatedRound(Request $request): array
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:60'],
            'sort_order' => ['nullable', 'integer', 'min:1', 'max:20'],
            'questions_to_serve' => ['required', 'integer', 'min:1', 'max:200'],
            'duration_minutes' => ['required', 'integer', 'min:5', 'max:300'],
            'qualifiers_limit' => ['nullable', 'integer', 'min:1', 'max:500'],
            'opens_at' => ['nullable', 'date'],
            'closes_at' => ['nullable', 'date', 'after_or_equal:opens_at'],
            'is_active' => ['boolean'],
        ]);

        $data['sort_order'] = $data['sort_order'] ?? 1;
        $data['is_active'] = $data['is_active'] ?? true;

        return $data;
    }

    public function results(Request $request): Response
    {
        $event = Event::current();
        $subjectId = $request->integer('subject_id') ?: null;

        $subjects = OlympiadSubject::query()
            ->where('event_id', $event?->id)
            ->orderBy('name')
            ->get(['id', 'name']);

        // Attempt tamu (mode uji developer) tidak masuk rekap panitia.
        $attempts = OlympiadAttempt::query()
            ->whereNotNull('participant_id')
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
            ->whereNotNull('participant_id')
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
    /**
     * Simpan gambar ilustrasi soal ke public/cbt/soal.
     *
     * Mengembalikan path relatif terhadap public root (null bila soal tanpa
     * gambar). Gambar lama dihapus saat diganti atau saat panitia mencentang
     * "hapus gambar", supaya folder tidak menumpuk berkas tak terpakai.
     */
    private function storeQuestionImage(Request $request, ?string $current = null): ?string
    {
        $request->validate([
            'image' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'remove_image' => ['nullable', 'boolean'],
        ]);

        $path = $current;

        if ($request->boolean('remove_image')) {
            if ($path && is_file(public_path($path))) {
                @unlink(public_path($path));
            }

            $path = null;
        }

        if ($file = $request->file('image')) {
            $folder = public_path('cbt/soal');

            if (! is_dir($folder)) {
                mkdir($folder, 0775, true);
            }

            $name = 'soal-'.Str::random(12).'.'.strtolower($file->getClientOriginalExtension() ?: 'jpg');
            $file->move($folder, $name);

            if ($path && is_file(public_path($path))) {
                @unlink(public_path($path));
            }

            $path = 'cbt/soal/'.$name;
        }

        return $path;
    }

    private function validatedQuestion(Request $request): array
    {
        $data = $request->validate([
            'round_id' => ['nullable', 'integer', 'exists:olympiad_rounds,id'],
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
            'round_id' => $data['round_id'] ?? null,
            'question_text' => $data['question_text'],
            'options' => $options,
            'answer_key' => strtoupper($data['answer_key']),
            'explanation' => $data['explanation'] ?? null,
            'is_active' => $data['is_active'] ?? true,
        ];
    }
}
