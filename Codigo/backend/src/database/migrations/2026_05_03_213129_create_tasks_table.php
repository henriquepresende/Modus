<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('tasks', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->date('date_start');
            $table->date('date_end');
            $table->enum('status', ['em_andamento', 'concluido', 'cancelado', 'atrasado'])->default('em_andamento');
            $table->boolean('is_important')->default(false);
            $table->foreignId('type_id')->constrained('type_task');
            $table->foreignId('step_id')->constrained('steps');
            $table->json('dependencies')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tasks');
    }
};
