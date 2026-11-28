<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnsureSchool
{
    /**
     * Halaman area sekolah hanya untuk akun operator sekolah yang aktif.
     *
     * Sebelumnya semua kondisi (akun panitia, akun nonaktif, sekolah kosong)
     * berakhir sama: halaman 403 mentah tanpa penjelasan. Sekarang tiap kondisi
     * diberi jalan keluar yang jelas supaya operator tidak mentok di 403.
     */
    public function handle(Request $request, \Closure $next): Response
    {
        $user = $request->user();

        if (! $user) {
            return redirect()->route('login');
        }

        if ($user->isAdmin()) {
            return redirect()
                ->route('admin.pendaftaran.index')
                ->with('error', 'Anda masuk sebagai panitia. Pendaftaran peserta dilakukan dari akun operator sekolah.');
        }

        if (! $user->isSchool()) {
            abort(403, 'Halaman ini khusus akun sekolah.');
        }

        if (! $user->is_active) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()
                ->route('login')
                ->withErrors(['login' => 'Akun sekolah ini dinonaktifkan. Hubungi panitia FPM untuk mengaktifkan kembali.']);
        }

        if (! $user->school_id) {
            abort(403, 'Akun sekolah ini belum terhubung ke data sekolah. Hubungi panitia FPM.');
        }

        return $next($request);
    }
}
