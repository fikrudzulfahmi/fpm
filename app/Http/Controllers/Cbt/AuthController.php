<?php

namespace App\Http\Controllers\Cbt;

use App\Http\Controllers\Controller;
use App\Http\Middleware\EnsureCbtParticipant;
use App\Models\Event;
use App\Models\OlympiadRound;
use App\Models\OlympiadSubject;
use App\Models\Participant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Login portal CBT peserta olimpiade.
 *
 * Kredensial dibuat panitia di halaman peserta lomba (menggantikan nomor
 * undian), lalu ditampilkan ke peserta/pihak sekolah.
 */
class AuthController extends Controller
{
    public function showLogin(Request $request): Response|RedirectResponse
    {
        if ($request->session()->has(EnsureCbtParticipant::SESSION_KEY)) {
            return redirect()->route('cbt.dashboard');
        }

        $event = Event::current();

        return Inertia::render('Cbt/Login', [
            'event' => [
                'name' => $event?->event_name,
                'year' => $event?->year,
            ],
        ]);
    }

    public function login(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'username' => ['required', 'string', 'max:60'],
            'password' => ['required', 'string', 'max:60'],
        ]);

        $username = trim($data['username']);

        // Username CBT memakai huruf besar (FPM1227001); terima input huruf kecil juga.
        $participant = Participant::query()
            ->whereRaw('UPPER(cbt_username) = ?', [strtoupper($username)])
            ->with('registration')
            ->first();

        // Pesan sengaja tidak membedakan username salah dan password salah.
        if (! $participant || ! $participant->cbt_password || ! hash_equals((string) $participant->cbt_password, $data['password'])) {
            return back()->withErrors([
                'username' => 'Username atau password tidak cocok. Hubungi panitia bila lupa.',
            ])->onlyInput('username');
        }

        if ($participant->registration?->status !== 'approved') {
            return back()->withErrors([
                'username' => 'Pendaftaran Anda belum disetujui panitia, akun CBT belum bisa dipakai.',
            ])->onlyInput('username');
        }

        $request->session()->regenerate();
        $request->session()->put(EnsureCbtParticipant::SESSION_KEY, $participant->id);

        return redirect()->intended(route('cbt.dashboard'));
    }

    public function logout(Request $request): RedirectResponse
    {
        $request->session()->forget(EnsureCbtParticipant::SESSION_KEY);
        $request->session()->regenerateToken();

        return redirect()->route('cbt.landing');
    }

    /**
     * Ringkasan mapel + babak untuk halaman landing publik (tanpa login).
     *
     * @return array<int, array<string, mixed>>
     */
    public static function publicSchedule(): array
    {
        $event = Event::current();

        return OlympiadSubject::query()
            ->where('event_id', $event?->id)
            ->where('is_active', true)
            ->with(['competition:id,name', 'rounds' => fn ($q) => $q->where('is_active', true)->ordered()])
            ->orderBy('sort_order')
            ->get()
            ->map(fn (OlympiadSubject $subject) => [
                'id' => $subject->id,
                'name' => $subject->name,
                'competition' => $subject->competition?->name,
                'rounds' => $subject->rounds->map(fn (OlympiadRound $round) => [
                    'name' => $round->name,
                    'questions' => $round->questions_to_serve,
                    'duration' => $round->duration_minutes,
                    'qualifiers' => $round->qualifiers_limit,
                    'opens_at' => $round->opens_at?->toIso8601String(),
                ])->values(),
            ])
            ->values()
            ->all();
    }
}
