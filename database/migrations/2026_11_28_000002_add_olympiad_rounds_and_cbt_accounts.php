<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Babak olimpiade + akun CBT peserta.
 *
 * Juknis FPM XII 2027: olimpiade memakai sistem penyisihan dan final.
 * Tiap babak punya aturan sendiri (100 soal, 120 menit) dan final diikuti
 * 20 nilai tertinggi. Karena itu babak disimpan sebagai baris data per mapel,
 * bukan konstanta di kode, supaya edisi berikutnya bisa mengganti aturan.
 *
 * Akun CBT dipisah dari akun sekolah: peserta login dengan username/password
 * yang dibuat panitia, bukan memakai akun sekolah.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('olympiad_rounds', function (Blueprint $table) {
            $table->id();
            $table->foreignId('subject_id')->constrained('olympiad_subjects')->cascadeOnDelete();
            $table->string('name');                       // Penyisihan, Final, ...
            $table->string('slug');
            $table->unsignedSmallInteger('sort_order')->default(1);
            $table->unsignedSmallInteger('questions_to_serve')->default(100);
            $table->unsignedSmallInteger('duration_minutes')->default(120);
            // Babak lanjutan: ambil N nilai tertinggi dari babak sebelumnya.
            $table->unsignedSmallInteger('qualifiers_limit')->nullable();
            $table->dateTime('opens_at')->nullable();
            $table->dateTime('closes_at')->nullable();
            $table->boolean('is_active')->default(true);
            // Diisi saat panitia mengumumkan hasil; babak berikutnya terbuka.
            $table->dateTime('results_published_at')->nullable();
            $table->timestamps();

            $table->unique(['subject_id', 'slug']);
            $table->index(['subject_id', 'sort_order']);
        });

        Schema::table('olympiad_questions', function (Blueprint $table) {
            $table->foreignId('round_id')->nullable()->after('subject_id')
                ->constrained('olympiad_rounds')->nullOnDelete();
        });

        Schema::table('olympiad_attempts', function (Blueprint $table) {
            $table->foreignId('round_id')->nullable()->after('subject_id')
                ->constrained('olympiad_rounds')->nullOnDelete();
            $table->index(['round_id', 'status']);
        });

        Schema::table('participants', function (Blueprint $table) {
            $table->string('cbt_username', 40)->nullable()->unique()->after('event_id');
            // Disimpan terenkripsi (bukan hash) karena panitia perlu menampilkan
            // ulang kredensial ke peserta yang kehilangan catatan.
            $table->text('cbt_password')->nullable()->after('cbt_username');
            $table->dateTime('cbt_generated_at')->nullable()->after('cbt_password');
        });
    }

    public function down(): void
    {
        Schema::table('participants', function (Blueprint $table) {
            $table->dropColumn(['cbt_username', 'cbt_password', 'cbt_generated_at']);
        });

        Schema::table('olympiad_attempts', function (Blueprint $table) {
            $table->dropConstrainedForeignId('round_id');
        });

        Schema::table('olympiad_questions', function (Blueprint $table) {
            $table->dropConstrainedForeignId('round_id');
        });

        Schema::dropIfExists('olympiad_rounds');
    }
};
