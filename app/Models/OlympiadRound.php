<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

/**
 * Satu babak olimpiade (Penyisihan, Final, dst.).
 *
 * Aturan tiap babak disimpan di baris ini supaya regulasi tiap tahun bisa
 * diganti panitia tanpa ubah kode: jumlah soal, durasi, dan berapa peserta
 * yang lolos ke babak berikutnya.
 */
class OlympiadRound extends Model
{
    protected $fillable = [
        'subject_id', 'name', 'slug', 'sort_order', 'questions_to_serve',
        'duration_minutes', 'qualifiers_limit', 'opens_at', 'closes_at',
        'is_active', 'results_published_at',
    ];

    protected $casts = [
        'sort_order' => 'integer',
        'questions_to_serve' => 'integer',
        'duration_minutes' => 'integer',
        'qualifiers_limit' => 'integer',
        'opens_at' => 'datetime',
        'closes_at' => 'datetime',
        'is_active' => 'boolean',
        'results_published_at' => 'datetime',
    ];

    public function subject(): BelongsTo
    {
        return $this->belongsTo(OlympiadSubject::class, 'subject_id');
    }

    public function questions(): HasMany
    {
        return $this->hasMany(OlympiadQuestion::class, 'round_id');
    }

    public function attempts(): HasMany
    {
        return $this->hasMany(OlympiadAttempt::class, 'round_id');
    }

    public function scopeOrdered(Builder $query): Builder
    {
        return $query->orderBy('sort_order')->orderBy('id');
    }

    public function windowState(): string
    {
        if (! $this->is_active) {
            return 'nonaktif';
        }

        if ($this->opens_at && now()->lt($this->opens_at)) {
            return 'belum';
        }

        if ($this->closes_at && now()->gt($this->closes_at)) {
            return 'tutup';
        }

        return 'buka';
    }

    public function isOpen(): bool
    {
        return $this->windowState() === 'buka';
    }

    public function previousRound(): ?self
    {
        return static::query()
            ->where('subject_id', $this->subject_id)
            ->where('sort_order', '<', $this->sort_order)
            ->orderByDesc('sort_order')
            ->first();
    }

    /**
     * Peringkat babak: satu baris per peserta (nilai terbaik), urut nilai
     * tertinggi lalu waktu selesai paling cepat — sesuai juknis: nilai sama
     * diambil waktu tercepat.
     */
    public function leaderboard(): Collection
    {
        $attempts = $this->attempts()
            ->whereIn('status', ['submitted', 'expired'])
            ->whereNotNull('participant_id')
            ->with(['participant.registration.school:id,school_name'])
            ->orderByDesc('score')
            ->orderBy('finished_at')
            ->orderBy('id')
            ->get();

        $seen = [];
        $rows = collect();

        foreach ($attempts as $attempt) {
            if (isset($seen[$attempt->participant_id])) {
                continue;
            }

            $seen[$attempt->participant_id] = true;
            $rows->push([
                'rank' => $rows->count() + 1,
                'participant_id' => $attempt->participant_id,
                'name' => $attempt->participant?->full_name ?? 'Peserta',
                'school' => $attempt->participant?->registration?->school?->school_name,
                'score' => $attempt->score,
                'correct_count' => $attempt->correct_count,
                'total_questions' => $attempt->total_questions,
                'finished_at' => $attempt->finished_at?->toIso8601String(),
                'attempt_id' => $attempt->id,
            ]);
        }

        return $rows;
    }

    /**
     * ID peserta yang berhak ikut babak ini. Babak pertama: semua peserta.
     * Babak lanjutan: N nilai tertinggi babak sebelumnya.
     *
     * @return array<int, int>
     */
    public function qualifiedParticipantIds(): array
    {
        $previous = $this->previousRound();

        if (! $previous) {
            return [];
        }

        $limit = $this->qualifiers_limit ?: $previous->qualifiers_limit;

        $ids = $previous->leaderboard()->pluck('participant_id');

        return ($limit ? $ids->take($limit) : $ids)->values()->all();
    }

    public function isQualifiedFor(?Participant $participant): bool
    {
        if (! $participant) {
            return false;
        }

        if (! $this->previousRound()) {
            return true;
        }

        return in_array($participant->id, $this->qualifiedParticipantIds(), true);
    }

    public function uniqueSlug(string $name, ?int $ignoreId = null): string
    {
        $base = Str::slug($name) ?: 'babak';
        $slug = $base;
        $i = 2;

        while (static::query()
            ->where('subject_id', $this->subject_id)
            ->where('slug', $slug)
            ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
            ->exists()) {
            $slug = $base.'-'.$i++;
        }

        return $slug;
    }
}
