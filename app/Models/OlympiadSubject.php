<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class OlympiadSubject extends Model
{
    protected $fillable = [
        'event_id', 'competition_id', 'name', 'slug', 'description',
        'duration_minutes', 'questions_to_serve', 'passing_score', 'max_attempts',
        'shuffle_questions', 'shuffle_options', 'opens_at', 'closes_at',
        'guest_code', 'is_active', 'sort_order',
    ];

    protected $casts = [
        'duration_minutes' => 'integer',
        'questions_to_serve' => 'integer',
        'passing_score' => 'integer',
        'max_attempts' => 'integer',
        'shuffle_questions' => 'boolean',
        'shuffle_options' => 'boolean',
        'opens_at' => 'datetime',
        'closes_at' => 'datetime',
        'is_active' => 'boolean',
        'sort_order' => 'integer',
    ];

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function competition(): BelongsTo
    {
        return $this->belongsTo(Competition::class);
    }

    public function rounds(): HasMany
    {
        return $this->hasMany(OlympiadRound::class, 'subject_id')->orderBy('sort_order')->orderBy('id');
    }

    public function questions(): HasMany
    {
        return $this->hasMany(OlympiadQuestion::class, 'subject_id');
    }

    public function attempts(): HasMany
    {
        return $this->hasMany(OlympiadAttempt::class, 'subject_id');
    }

    /**
     * Status pendaftaran ujian: dibuka, belum dibuka, ditutup, atau nonaktif.
     */
    public function windowState(): string
    {
        if (! $this->is_active) {
            return 'nonaktif';
        }

        $now = now();

        if ($this->opens_at && $now->lt($this->opens_at)) {
            return 'belum';
        }

        if ($this->closes_at && $now->gt($this->closes_at)) {
            return 'tutup';
        }

        return 'buka';
    }

    public function isOpen(): bool
    {
        return $this->windowState() === 'buka';
    }

    /**
     * Mapel yang sama tidak boleh punya dua slug identik dalam satu event.
     */
    public static function uniqueSlug(int $eventId, string $name, ?int $ignoreId = null): string
    {
        $base = Str::slug($name) ?: 'mapel';
        $slug = $base;
        $i = 2;

        while (static::query()
            ->where('event_id', $eventId)
            ->where('slug', $slug)
            ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
            ->exists()) {
            $slug = $base.'-'.$i++;
        }

        return $slug;
    }
}
