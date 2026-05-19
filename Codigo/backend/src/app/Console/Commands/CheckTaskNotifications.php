<?php

namespace App\Console\Commands;

use App\Enums\NotificationType;
use App\Models\Notification;
use App\Models\Task;
use Carbon\Carbon;
use Illuminate\Console\Command;

class CheckTaskNotifications extends Command
{
    protected $signature   = 'notifications:check-tasks';
    protected $description = 'Verifica tarefas atrasadas e próximas do vencimento e gera notificações.';

    public function handle(): void
    {
        $today = Carbon::today();

        $this->checkAtraso($today);
        $this->checkProximo($today);

        $this->info('Notificações verificadas com sucesso.');
    }

    private function checkAtraso(Carbon $today): void
    {
        $tasks = Task::whereDate('date_end', '<', $today)
            ->whereNotIn('status', ['concluido', 'cancelado'])
            ->whereDoesntHave('notifications', function ($q) use ($today) {
                $q->where('type', NotificationType::ATRASO)
                ->whereDate('created_at', $today);
            })
            ->get();

        foreach ($tasks as $task) {
            Notification::create([
                'title'   => 'Tarefa atrasada',
                'message' => "A tarefa \"{$task->name}\" passou do prazo.",
                'task_id' => $task->id,
                'type'    => NotificationType::ATRASO,
            ]);
        }

        $this->info("ATRASO: {$tasks->count()} notificação(ões) gerada(s).");
    }

    private function checkProximo(Carbon $today): void
    {
        foreach ([1, 2, 3] as $days) {
            $targetDate = $today->copy()->addDays($days);
            $label      = $days === 1 ? '1 dia' : "{$days} dias";

            $tasks = Task::whereDate('date_end', $targetDate)
                ->whereNotIn('status', ['concluido', 'cancelado'])
                ->whereDoesntHave('notifications', function ($q) use ($today, $days) {
                    $q->where('type', NotificationType::PROXIMO)
                    ->whereDate('created_at', $today)
                    ->where('message', 'like', "%{$days} dia%");
                })
                ->get();

            foreach ($tasks as $task) {
                Notification::create([
                    'title'   => 'Prazo se aproximando',
                    'message' => "A tarefa \"{$task->name}\" vence em {$label}.",
                    'task_id' => $task->id,
                    'type'    => NotificationType::PROXIMO,
                ]);
            }

            $this->info("PROXIMO ({$label}): {$tasks->count()} notificação(ões) gerada(s).");
        }
    }
}