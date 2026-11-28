<?php

namespace App\Http\Controllers\Cbt;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\OlympiadAttempt;
use App\Models\OlympiadRound;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\View\View;

/**
 * Mode uji coba ujian tanpa akun peserta.
 *
 * Dipakai developer/panitia untuk memeriksa alur ujian (tampilan soal, gambar,
 * timer, pengumpulan, pembahasan) tanpa memakai akun peserta asli. Attempt yang
 * dibuat di sini tidak punya participant_id, tidak masuk peringkat, dan hanya
 * bisa dibuka dari sesi browser yang membuatnya.
 *
 * Seluruh rute di controller ini mati (404) kecuali config fpm.cbt_guest_test
 * dinyalakan lewat env FPM_CBT_GUEST_TEST=true.
 */
class GuestTestController extends Controller
{
    public const SESSION_KEY = 'cbt_guest_tokens';

    public function form(Request $request): View
    {
        // Tanpa flag/kunci, halaman ini hanya meminta kunci uji; tidak ada
        // soal yang bisa dibuka sebelum kunci benar.
        if (! self::allowed($request)) {
            abort_if(blank(config('fpm.cbt_guest_test_key')), 404);

            return view('cbt.guest-key');
        }

        $event = Event::current();

        // Mode uji sengaja mengabaikan status aktif mapel/babak supaya
        // developer bisa memeriksa soal sebelum jadwal dibuka ke peserta.
        $rounds = OlympiadRound::query()
            ->whereHas('subject', fn ($q) => $q->where('event_id', $event?->id))
            ->with('subject:id,name')
            ->ordered()
            ->get()
            ->filter(fn (OlympiadRound $round) => $round->questions()->where('is_active', true)->count() > 0)
            ->map(fn (OlympiadRound $round) => [
                'id' => $round->id,
                'label' => ($round->subject?->name ?? 'Mapel').' · '.$round->name,
                'questions' => $round->questions()->where('is_active', true)->count(),
                'duration' => $round->duration_minutes,
            ])
            ->values();

        return view('cbt.guest', [
            'rounds' => $rounds,
            'eventName' => $event?->event_name,
            'eventYear' => $event?->year,
        ]);
    }

    /** Cocokkan kunci uji yang diketik penguji, lalu simpan di sesi. */
    public function unlock(Request $request): RedirectResponse
    {
        $key = (string) config('fpm.cbt_guest_test_key');

        abort_if(blank($key), 404);

        $data = $request->validate(['k' => ['required', 'string', 'max:64']]);

        if (! hash_equals($key, $data['k'])) {
            return back()->withErrors(['k' => 'Kunci uji tidak cocok.']);
        }

        $request->session()->put(self::SESSION_KEY.':ok', true);

        return redirect()->route('cbt.guest');
    }

    public function start(Request $request): RedirectResponse
    {
        $this->guard($request);

        $data = $request->validate([
            'round_id' => ['required', 'integer', 'exists:olympiad_rounds,id'],
            'name' => ['required', 'string', 'max:80'],
            'school' => ['nullable', 'string', 'max:120'],
        ]);

        $round = OlympiadRound::with('subject')->findOrFail($data['round_id']);

        abort_unless($round->subject?->event_id === Event::current()?->id, 404);

        $questionIds = $round->questions()->where('is_active', true)->pluck('id')->all();

        abort_if(count($questionIds) === 0, 403, 'Bank soal babak ini masih kosong.');

        if ($round->subject->shuffle_questions) {
            shuffle($questionIds);
        }

        $questionIds = array_slice($questionIds, 0, min($round->questions_to_serve, count($questionIds)));

        $attempt = OlympiadAttempt::create([
            'subject_id' => $round->subject_id,
            'round_id' => $round->id,
            'participant_id' => null,
            'guest_name' => trim($data['name']),
            'guest_school' => $data['school'] ? trim($data['school']) : 'Uji developer',
            'access_token' => Str::random(48),
            'question_order' => array_values($questionIds),
            'status' => 'in_progress',
            'started_at' => now(),
            'expires_at' => now()->addMinutes($round->duration_minutes),
            'total_questions' => count($questionIds),
        ]);

        $tokens = (array) $request->session()->get(self::SESSION_KEY, []);
        $tokens[] = $attempt->access_token;
        $request->session()->put(self::SESSION_KEY, array_slice(array_unique($tokens), -10));

        return redirect()->route('cbt.attempt', $attempt->access_token);
    }

    /**
     * Mode uji terbuka bila flag global menyala, atau bila kunci rahasia
     * dicocokkan lewat ?k=<kunci> (dipakai untuk menguji di produksi tanpa
     * menampilkan tautan apa pun di halaman publik).
     */
    public static function allowed(Request $request): bool
    {
        if (config('fpm.cbt_guest_test')) {
            return true;
        }

        $key = (string) config('fpm.cbt_guest_test_key');

        if ($key === '') {
            return false;
        }

        if (hash_equals($key, (string) $request->query('k', ''))) {
            $request->session()->put(self::SESSION_KEY.':ok', true);

            return true;
        }

        return (bool) $request->session()->get(self::SESSION_KEY.':ok', false);
    }

    private function guard(Request $request): void
    {
        abort_unless(self::allowed($request), 404);
    }
}
