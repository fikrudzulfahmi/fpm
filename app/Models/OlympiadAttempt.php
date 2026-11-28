<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class OlympiadAttempt extends Model
{
    protected $fillable = [
        'subject_id', 'round_id', 'user_id', 'participant_id', 'guest_name', 'guest_school',
        'access_token', 'question_order', 'status', 'started_at', 'expires_at',
        'finished_at', 'score', 'correct_count', 'total_questions',
    ];

    protected $casts = [
        'question_order' => 'array',
        'started_at' => 'datetime',
        'expires_at' => 'datetime',
        'finished_at' => 'datetime',
        'score' => 'integer',
        'correct_count' => 'integer',
        'total_questions' => 'integer',
    ];

    public function subject(): BelongsTo
    {
        return $this->belongsTo(OlympiadSubject::class, 'subject_id');
    }

    public function round(): BelongsTo
    {
        return $this->belongsTo(OlympiadRound::class, 'round_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function participant(): BelongsTo
    {
        return $this->belongsTo(Participant::class);
    }

    public function answers(): HasMany
    {
        return $this->hasMany(OlympiadAnswer::class, 'attempt_id');
    }

    public function isGuest(): bool
    {
        return $this->user_id === null;
    }

    public function isRunning(): bool
    {
        return $this->status === 'in_progress' && $this->expires_at->isFuture();
    }

    public function secondsLeft(): int
    {
        return max(0, now()->diffInSeconds($this->expires_at, false));
    }

    public function displayName(): string
    {
        if ($this->participant) {
            return $this->participant->full_name;
        }

        return $this->guest_name ?: ($this->user?->name ?? 'Peserta');
    }

    public function displaySchool(): ?string
    {
        if ($this->participant) {
            return $this->participant->registration?->school?->school_name;
        }

        return $this->guest_school;
    }

    /**
     * Nilai ulang jawaban lalu tandai selesai. Dipakai saat peserta menekan
     * "Selesai" maupun saat waktu habis (submit otomatis di server).
     */
    public function finalize(): void
    {
        if ($this->status !== 'in_progress') {
            return;
        }

        $questions = OlympiadQuestion::whereIn('id', $this->question_order ?? [])->get()->keyBy('id');
        $answers = $this->answers()->get()->keyBy('question_id');

        $correct = 0;
        $total = count($this->question_order ?? []);

        foreach ($this->question_order ?? [] as $questionId) {
            $question = $questions->get($questionId);
            $answer = $answers->get($questionId);

            if (! $question || ! $answer || ! $answer->choice) {
                continue;
            }

            $isCorrect = strtoupper($answer->choice) === strtoupper($question->answer_key);

            if ($isCorrect) {
                $correct++;
            }

            if ($answer->is_correct !== $isCorrect) {
                $answer->update(['is_correct' => $isCorrect]);
            }
        }

        $this->update([
            'status' => $this->expires_at->isPast() ? 'expired' : 'submitted',
            'finished_at' => now(),
            'correct_count' => $correct,
            'total_questions' => $total,
            'score' => $total > 0 ? (int) round($correct / $total * 100) : 0,
        ]);
    }
}
