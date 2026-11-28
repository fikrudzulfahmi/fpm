<?php

namespace App\Http\Middleware;

use App\Models\Participant;
use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

/**
 * Sesi login portal CBT. Peserta login memakai akun CBT (username/password
 * yang dibuat panitia), bukan akun sekolah, sehingga portal ujian bisa
 * berdiri sendiri tanpa navbar situs utama.
 */
class EnsureCbtParticipant
{
    public const SESSION_KEY = 'cbt_participant_id';

    public function handle(Request $request, Closure $next): Response
    {
        $participant = $this->resolve($request);

        if (! $participant) {
            $request->session()->forget(self::SESSION_KEY);

            return redirect()->route('cbt.login');
        }

        $request->attributes->set('cbt_participant', $participant);

        Inertia::share('cbt_participant', [
            'id' => $participant->id,
            'name' => $participant->full_name,
            'school' => $participant->registration?->school?->school_name,
            'nisn' => $participant->nisn,
            'competition' => $participant->registration?->competition?->name,
        ]);

        return $next($request);
    }

    public function resolve(Request $request): ?Participant
    {
        $id = $request->session()->get(self::SESSION_KEY);

        if (! $id) {
            return null;
        }

        $participant = Participant::with(['registration.school:id,school_name', 'registration.competition:id,name'])
            ->find($id);

        if (! $participant || $participant->registration?->status !== 'approved') {
            return null;
        }

        return $participant;
    }
}
