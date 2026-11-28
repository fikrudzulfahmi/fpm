<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Modul elearning olimpiade.
 *
 * Regulasi tiap tahun berbeda, jadi mata pelajaran (IPA, MIPA, Matematika,
 * Aswaja, PAI, dst.) disimpan per event. Panitia membuat mapel + mengatur
 * aturan ujian (jumlah soal, durasi, bobot kelulusan) setiap edisi.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('olympiad_subjects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->constrained('events')->cascadeOnDelete();
            // Opsional: hubungkan mapel ke cabang lomba supaya peserta yang
            // sudah lolos verifikasi otomatis berhak ikut ujian.
            $table->foreignId('competition_id')->nullable()->constrained('competitions')->nullOnDelete();
            $table->string('name');
            $table->string('slug');
            $table->text('description')->nullable();
            $table->unsignedSmallInteger('duration_minutes')->default(60);
            $table->unsignedSmallInteger('questions_to_serve')->default(20);
            $table->unsignedSmallInteger('passing_score')->default(60);
            $table->unsignedSmallInteger('max_attempts')->default(1);
            $table->boolean('shuffle_questions')->default(true);
            $table->boolean('shuffle_options')->default(true);
            $table->dateTime('opens_at')->nullable();
            $table->dateTime('closes_at')->nullable();
            // Kode uji coba untuk akun tamu; kosong = tamu tidak diizinkan.
            $table->string('guest_code', 32)->nullable();
            $table->boolean('is_active')->default(true);
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();

            $table->unique(['event_id', 'slug']);
        });

        Schema::create('olympiad_questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('subject_id')->constrained('olympiad_subjects')->cascadeOnDelete();
            $table->text('question_text');
            // Opsi disimpan sebagai objek {"A": "...", "B": "...", ...} agar
            // jumlah opsi bisa 4 atau 5 tanpa ubah skema.
            $table->json('options');
            $table->char('answer_key', 1);
            $table->text('explanation')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('olympiad_attempts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('subject_id')->constrained('olympiad_subjects')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('participant_id')->nullable()->constrained('participants')->nullOnDelete();
            $table->string('guest_name')->nullable();
            $table->string('guest_school')->nullable();
            $table->string('access_token', 64)->unique();
            $table->json('question_order');
            $table->string('status', 20)->default('in_progress');
            $table->dateTime('started_at');
            $table->dateTime('expires_at');
            $table->dateTime('finished_at')->nullable();
            $table->unsignedSmallInteger('score')->default(0);
            $table->unsignedSmallInteger('correct_count')->default(0);
            $table->unsignedSmallInteger('total_questions')->default(0);
            $table->timestamps();

            $table->index(['subject_id', 'user_id']);
        });

        Schema::create('olympiad_answers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('attempt_id')->constrained('olympiad_attempts')->cascadeOnDelete();
            $table->foreignId('question_id')->constrained('olympiad_questions')->cascadeOnDelete();
            $table->char('choice', 1)->nullable();
            $table->boolean('is_correct')->nullable();
            $table->timestamps();

            $table->unique(['attempt_id', 'question_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('olympiad_answers');
        Schema::dropIfExists('olympiad_attempts');
        Schema::dropIfExists('olympiad_questions');
        Schema::dropIfExists('olympiad_subjects');
    }
};
