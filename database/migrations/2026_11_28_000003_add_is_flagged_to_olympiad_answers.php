<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('olympiad_answers', function (Blueprint $table) {
            $table->boolean('is_flagged')->default(false)->after('is_correct');
        });
    }

    public function down(): void
    {
        Schema::table('olympiad_answers', function (Blueprint $table) {
            $table->dropColumn('is_flagged');
        });
    }
};
