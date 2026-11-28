<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OlympiadAnswer extends Model
{
    protected $fillable = ['attempt_id', 'question_id', 'choice', 'is_correct', 'is_flagged'];

    protected $casts = ['is_correct' => 'boolean', 'is_flagged' => 'boolean'];

    public function attempt(): BelongsTo
    {
        return $this->belongsTo(OlympiadAttempt::class, 'attempt_id');
    }

    public function question(): BelongsTo
    {
        return $this->belongsTo(OlympiadQuestion::class, 'question_id');
    }
}
