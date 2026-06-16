<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\Task;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    // INDICADOR 1: Taxa de Conclusão
    public function getCompletionRate(Project $project)
    {
        $totalTasks = Task::whereHas('step', function ($query) use ($project) {
            $query->where('project_id', $project->id);
        })->count();

        $completedTasks = Task::whereHas('step', function ($query) use ($project) {
            $query->where('project_id', $project->id);
        })->where('status', 'concluido')->count();

        $completionRate = $totalTasks > 0 ? round(($completedTasks / $totalTasks) * 100, 2) : 0;

        return response()->json([
            'indicator' => 'Taxa de Conclusão',
            'project' => $project->name,
            'completed_tasks' => $completedTasks,
            'total_tasks' => $totalTasks,
            'completion_rate' => $completionRate . '%',
        ]);
    }

    // INDICADOR 2: Distribuição de Status
    public function getTasksByStatus(Project $project)
    {
        $tasksByStatus = Task::whereHas('step', function ($query) use ($project) {
            $query->where('project_id', $project->id);
        })
        ->selectRaw('status, COUNT(*) as count')
        ->groupBy('status')
        ->get();

        return response()->json([
            'indicator' => 'Distribuição de Status',
            'project' => $project->name,
            'data' => $tasksByStatus,
        ]);
    }

    // INDICADOR 3: Progresso por Etapa
    public function getProgressByStep(Project $project)
    {
        $steps = $project->steps()->with('tasks')->get();

        $progressData = $steps->map(function ($step) {
            $total = $step->tasks->count();
            $completed = $step->tasks->where('status', 'concluido')->count();
            $progress = $total > 0 ? round(($completed / $total) * 100, 2) : 0;

            return [
                'step_name' => $step->name,
                'completed' => $completed,
                'total' => $total,
                'progress_percentage' => $progress,
            ];
        });

        return response()->json([
            'indicator' => 'Progresso por Etapa',
            'project' => $project->name,
            'data' => $progressData,
        ]);
    }

    // Exportar CSV (abre no Excel)
    public function exportExcel(Project $project)
    {
        $csv = $this->generateCSV($project);
        $filename = "relatorio_{$project->name}_{$project->id}.csv";

        return response($csv, 200, [
            'Content-Type' => 'text/csv; charset=utf-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ]);
    }

    // Gerar CSV com os 3 indicadores
    private function generateCSV(Project $project)
    {
        $csv = "\xEF\xBB\xBF";
        $csv .= "RELATÓRIO DO PROJETO: {$project->name}\n";
        $csv .= "Data: " . now()->format('d/m/Y H:i') . "\n\n";

        // INDICADOR 1
        $csv .= "INDICADOR 1: TAXA DE CONCLUSÃO\n";
        $totalTasks = Task::whereHas('step', function ($query) use ($project) {
            $query->where('project_id', $project->id);
        })->count();

        $completedTasks = Task::whereHas('step', function ($query) use ($project) {
            $query->where('project_id', $project->id);
        })->where('status', 'concluido')->count();

        $completionRate = $totalTasks > 0 ? round(($completedTasks / $totalTasks) * 100, 2) : 0;

        $csv .= "Total de Tarefas,{$totalTasks}\n";
        $csv .= "Tarefas Concluídas,{$completedTasks}\n";
        $csv .= "Taxa de Conclusão (%)," . number_format($completionRate, 2, ',', '') . "\n\n";

        // INDICADOR 2
        $csv .= "INDICADOR 2: DISTRIBUIÇÃO DE STATUS\n";
        $csv .= "Status,Quantidade\n";

        $tasksByStatus = Task::whereHas('step', function ($query) use ($project) {
            $query->where('project_id', $project->id);
        })
            ->selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->get();

        foreach ($tasksByStatus as $status) {
            $statusLabel = $this->translateStatus($status->status);
            $csv .= "{$statusLabel},{$status->count}\n";
        }

        $csv .= "\n";

        // INDICADOR 3
        $csv .= "INDICADOR 3: PROGRESSO POR ETAPA\n";
        $csv .= "Etapa,Concluídas,Total,Progresso (%)\n";

        $steps = $project->steps()->with('tasks')->get();

        foreach ($steps as $step) {
            $total = $step->tasks->count();
            $completed = $step->tasks->where('status', 'concluido')->count();
            $progress = $total > 0 ? round(($completed / $total) * 100, 2) : 0;

            $stepName = $step->name;
            $progressFormatted = number_format($progress, 2, ',', '');

            $csv .= "\"{$stepName}\",{$completed},{$total},{$progressFormatted}\n";
        }

        return $csv;
    }

    private function translateStatus($status)
    {
        $translations = [
            'em_andamento' => 'Em Andamento',
            'concluido' => 'Concluído',
            'cancelado' => 'Cancelado',
            'atrasado' => 'Atrasado',
        ];

        return $translations[$status] ?? $status;
    }
}