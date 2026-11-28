<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('olympiad_questions', function (Blueprint $table) {
            // Gambar ilustrasi soal (opsional), path relatif di disk public.
            $table->string('image_path')->nullable()->after('question_text');
        });
    }

    public function down(): void
    {
        Schema::table('olympiad_questions', function (Blueprint $table) {
            $table->dropColumn('image_path');
        });
    }
};
