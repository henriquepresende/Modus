<?php

namespace Database\Seeders;

use App\Enums\TaskStatusEnum;
use App\Models\Task;
use App\Models\User;
use Illuminate\Database\Seeder;

class TaskSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $admin = User::where('email', 'admin@admin.com')->first();

        if (! $admin) {
            return;
        }

        $samples = [
            [
                'title' => 'Estudo preliminar — Residência Silva',
                'description' => 'Levantamento fotográfico e primeiras composições volumétricas.',
                'status' => TaskStatusEnum::EM_ANDAMENTO,
                'due_date' => now()->addDays(5),
            ],
            [
                'title' => 'Compatibilização hidrossanitária',
                'description' => 'Aguardando retorno do consultor.',
                'status' => TaskStatusEnum::BLOQUEADA,
                'due_date' => now()->addDays(12),
            ],
            [
                'title' => 'Memorial descritivo para aprovação',
                'description' => 'Depende da versão final da planta humanizada.',
                'status' => TaskStatusEnum::DEPENDENTE,
                'due_date' => now()->addDays(20),
            ],
            [
                'title' => 'Entrega anteprojeto — Edifício Comercial Aurora',
                'description' => 'Pacote PDF e modelo BIM revisado.',
                'status' => TaskStatusEnum::CONCLUIDA,
                'due_date' => now()->subDays(2),
            ],
        ];

        foreach ($samples as $row) {
            Task::create([
                'user_id' => $admin->id,
                'title' => $row['title'],
                'description' => $row['description'],
                'status' => $row['status'],
                'due_date' => $row['due_date'],
            ]);
        }
    }
}
