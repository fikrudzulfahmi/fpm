<?php

namespace App\Console\Commands;

use App\Models\Participant;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

/**
 * Menyeragamkan username CBT yang sudah terlanjur dibuat dengan pola lama
 * (NISN / nama) menjadi FPM1227NNN berurutan. Password tidak diubah.
 */
class RenumberCbtUsernames extends Command
{
    protected $signature = 'cbt:renumber {--dry-run : Tampilkan rencana tanpa menyimpan}';

    protected $description = 'Ubah username CBT lama menjadi format FPM1227NNN berurutan (maks 140)';

    public function handle(): int
    {
        $prefix = Participant::cbtUsernamePrefix();
        $participants = Participant::query()
            ->whereNotNull('cbt_username')
            ->orderBy('id')
            ->get(['id', 'full_name', 'cbt_username']);

        if ($participants->isEmpty()) {
            $this->info('Belum ada akun CBT.');

            return self::SUCCESS;
        }

        $dry = (bool) $this->option('dry-run');
        $seq = 0;
        $changed = 0;
        $skipped = 0;

        DB::beginTransaction();

        foreach ($participants as $participant) {
            $seq++;

            if ($seq > Participant::CBT_QUOTA) {
                $this->warn("Kuota {$prefix} habis di {$participant->full_name}; username dibiarkan {$participant->cbt_username}.");
                $skipped++;

                continue;
            }

            $username = $prefix.str_pad((string) $seq, 3, '0', STR_PAD_LEFT);

            if ($username === $participant->cbt_username) {
                continue;
            }

            $this->line("{$participant->cbt_username} -> {$username} ({$participant->full_name})");

            if (! $dry) {
                $participant->forceFill(['cbt_username' => $username])->save();
            }

            $changed++;
        }

        $dry ? DB::rollBack() : DB::commit();

        $this->info(($dry ? '[dry-run] ' : '')."username diubah: {$changed}, dilewati: {$skipped}");

        return self::SUCCESS;
    }
}
