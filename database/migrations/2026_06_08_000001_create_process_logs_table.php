<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('process_logs', function (Blueprint $table) {
            $table->id();
            $table->char('request_id', 36)->index();
            $table->char('trace_id', 36)->nullable()->index();
            $table->enum('level', ['info', 'warning', 'error'])->default('info')->index();
            $table->string('module', 100)->nullable()->index();
            $table->string('process', 255)->index();
            $table->string('step', 255)->nullable();
            $table->enum('status', ['start', 'success', 'fail', 'completed'])->index();
            $table->unsignedBigInteger('actor_id')->nullable()->index();
            $table->string('related_type', 255)->nullable();
            $table->unsignedBigInteger('related_id')->nullable();
            $table->string('endpoint', 500)->nullable();
            $table->string('method', 10)->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->string('user_agent', 500)->nullable();
            $table->integer('duration_ms')->nullable();
            $table->text('message')->nullable();
            $table->json('context')->nullable();
            $table->text('error_message')->nullable();
            $table->string('error_code', 50)->nullable();
            $table->string('error_file', 500)->nullable();
            $table->integer('error_line')->nullable();
            $table->string('error_class', 255)->nullable();
            $table->string('error_function', 255)->nullable();
            $table->longText('stack_trace')->nullable();
            $table->string('environment', 50)->nullable();
            $table->timestamps();

            $table->index(['related_type', 'related_id']);
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('process_logs');
    }
};
