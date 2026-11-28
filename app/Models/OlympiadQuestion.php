<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OlympiadQuestion extends Model
{
    protected $fillable = ['subject_id', 'round_id', 'question_text', 'image_path', 'options', 'answer_key', 'explanation', 'is_active'];

    protected $casts = [
        'options' => 'array',
        'is_active' => 'boolean',
    ];

    /**
     * URL gambar ilustrasi soal, null bila soal tidak punya gambar.
     */
    public function imageUrl(): ?string
    {
        return filled($this->image_path) ? asset($this->image_path) : null;
    }

    public function subject(): BelongsTo
    {
        return $this->belongsTo(OlympiadSubject::class, 'subject_id');
    }

    public function round(): BelongsTo
    {
        return $this->belongsTo(OlympiadRound::class, 'round_id');
    }

    /**
     * Opsi dalam bentuk array terurut A, B, C, D, E.
     *
     * @return array<string, string>
     */
    public function optionList(): array
    {
        $options = $this->options ?? [];

        if (array_is_list($options)) {
            $options = array_combine(range('A', chr(64 + count($options))), $options) ?: [];
        }

        ksort($options);

        return $options;
    }

    /**
     * Opsi yang ditampilkan pada satu percobaan ujian.
     *
     * Urutan diacak deterministik (seed = percobaan + soal) supaya dua peserta
     * tidak melihat susunan opsi yang sama, tetapi server tetap bisa memetakan
     * pilihan yang dikirim peserta kembali ke kunci aslinya.
     *
     * @return array<int, array{key: string, text: string}>
     */
    public function optionsForAttempt(int $attemptId): array
    {
        $options = $this->optionList();
        $keys = array_keys($options);

        if ($this->subject?->shuffle_options !== false) {
            $seed = crc32($attemptId.':'.$this->id);
            usort($keys, fn ($a, $b) => crc32($seed.$a) <=> crc32($seed.$b));
        }

        return array_map(fn (string $key) => [
            'key' => $key,
            'text' => $options[$key],
        ], $keys);
    }

    /**
     * Terjemahkan huruf pilihan yang dilihat peserta (A, B, C, ...) menjadi
     * kunci opsi asli di bank soal.
     */
    public function originalKeyForDisplayed(int $attemptId, string $displayed): ?string
    {
        $displayed = strtoupper($displayed);
        $index = ord($displayed) - 65;

        return $this->optionsForAttempt($attemptId)[$index]['key'] ?? null;
    }
}
