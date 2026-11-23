<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Berkas unduhan publik (juknis, kisi-kisi, lampiran) yang diunggah panitia.
 * File disimpan di disk `local` (privat) dan disajikan lewat DocumentController.
 */
class Document extends Model
{
    public const CATEGORIES = [
        'juknis' => 'Juknis',
        'kisi_kisi' => 'Kisi-kisi',
        'lainnya' => 'Lainnya',
    ];

    protected $fillable = [
        'event_id',
        'competition_id',
        'title',
        'category',
        'description',
        'file_path',
        'file_name',
        'mime_type',
        'size',
        'download_count',
        'is_public',
        'sort_order',
        'uploaded_by',
    ];

    protected $casts = [
        'is_public' => 'boolean',
        'size' => 'integer',
        'download_count' => 'integer',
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

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    public function scopeVisible(Builder $query): Builder
    {
        return $query->where('is_public', true);
    }

    public function getCategoryLabelAttribute(): string
    {
        return self::CATEGORIES[$this->category] ?? 'Lainnya';
    }

    public function getSizeLabelAttribute(): string
    {
        $bytes = (int) $this->size;

        if ($bytes >= 1024 * 1024) {
            return number_format($bytes / 1048576, 1, ',', '.').' MB';
        }

        if ($bytes >= 1024) {
            return round($bytes / 1024).' KB';
        }

        return max(0, $bytes).' B';
    }

    public function getExtensionAttribute(): string
    {
        return strtoupper(pathinfo($this->file_name, PATHINFO_EXTENSION) ?: 'FILE');
    }
}
