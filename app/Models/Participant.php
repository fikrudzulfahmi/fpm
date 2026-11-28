<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Participant extends Model
{
    protected $fillable = [
        'registration_id', 'nisn', 'full_name', 'gender', 'birth_date', 'event_id',
        'cbt_username', 'cbt_password', 'cbt_generated_at',
    ];

    protected $casts = [
        'birth_date' => 'date',
        // Password disimpan terenkripsi: panitia perlu menampilkan ulang
        // kredensial jika peserta kehilangan catatan.
        'cbt_password' => 'encrypted',
        'cbt_generated_at' => 'datetime',
    ];

    public function registration(): BelongsTo
    {
        return $this->belongsTo(Registration::class);
    }

    public function attempts(): HasMany
    {
        return $this->hasMany(OlympiadAttempt::class, 'participant_id');
    }

    /**
     * Buat akun CBT (username + password) bila belum ada.
     * Mengembalikan password plaintext hanya saat dibuat/di-reset.
     *
     * @return array{username: string, password: string}|null
     */
    public function ensureCbtAccount(bool $force = false): ?array
    {
        if ($this->cbt_username && $this->cbt_password && ! $force) {
            return null;
        }

        $password = static::randomCbtPassword();

        $this->forceFill([
            'cbt_username' => $this->cbt_username ?: static::makeCbtUsername($this),
            'cbt_password' => $password,
            'cbt_generated_at' => now(),
        ])->save();

        return ['username' => $this->cbt_username, 'password' => $password];
    }

    /**
     * Kuota akun CBT per event: nomor urut 001..140.
     */
    public const CBT_QUOTA = 140;

    /**
     * Prefix username CBT: FPM + XII (12) + dua digit tahun event.
     * Event 2027 -> FPM1227 + 3 digit urut, contoh FPM1227001.
     */
    public static function cbtUsernamePrefix(): string
    {
        $year = (int) (Event::current()?->year ?? date('Y'));

        return 'FPM12'.substr((string) $year, -2);
    }

    /**
     * Username berurutan: FPM1227001, FPM1227002, ... maksimal CBT_QUOTA.
     * Bila kuota habis, pakai pola lama (NISN/nama) supaya pendaftaran tidak gagal.
     */
    public static function makeCbtUsername(self $participant): string
    {
        $prefix = static::cbtUsernamePrefix();
        $next = static::nextCbtNumber($prefix);

        if ($next <= static::CBT_QUOTA) {
            return $prefix.str_pad((string) $next, 3, '0', STR_PAD_LEFT);
        }

        return static::legacyCbtUsername($participant);
    }

    /**
     * Nomor urut berikutnya untuk prefix tertentu (lanjut dari nomor terbesar).
     */
    public static function nextCbtNumber(string $prefix): int
    {
        $max = 0;

        static::query()
            ->where('cbt_username', 'like', $prefix.'%')
            ->pluck('cbt_username')
            ->each(function ($username) use ($prefix, &$max) {
                if (preg_match('/^'.preg_quote($prefix, '/').'(\d{3})$/', (string) $username, $m)) {
                    $max = max($max, (int) $m[1]);
                }
            });

        return $max + 1;
    }

    /**
     * Pola lama (NISN atau nama) — hanya dipakai bila kuota 140 sudah penuh.
     */
    public static function legacyCbtUsername(self $participant): string
    {
        $nisn = preg_replace('/\D/', '', (string) $participant->nisn);

        if ($nisn && strlen($nisn) >= 6 && ! static::query()->where('cbt_username', $nisn)->exists()) {
            return $nisn;
        }

        $base = Str::slug($participant->full_name) ?: 'peserta';
        $base = substr(str_replace('-', '.', $base), 0, 18);
        $username = $base;
        $i = 1;

        while (static::query()->where('cbt_username', $username)->exists()) {
            $username = $base.$i++;
        }

        return $username;
    }

    /**
     * Tanpa huruf/angka mirip: i, l, o, 0, 1.
     */
    public static function randomCbtPassword(int $length = 8): string
    {
        $chars = 'abcdefghjkmnpqrstuvwxyz23456789';
        $max = strlen($chars) - 1;
        $out = '';

        for ($i = 0; $i < $length; $i++) {
            $out .= $chars[random_int(0, $max)];
        }

        return $out;
    }

    /**
     * Cek apakah NISN sudah terdaftar di event tertentu (di luar peserta yang di-reject).
     * Mengembalikan data registrasi & lomba yang ditemukan atau null.
     */
    public static function findActiveInEvent(string $nisn, int $eventId): ?self
    {
        return static::query()
            ->where('nisn', $nisn)
            ->where('event_id', $eventId)
            ->whereHas('registration', fn (Builder $q) => $q->where('status', '!=', 'rejected'))
            ->with(['registration.competition:id,name'])
            ->first();
    }
}
