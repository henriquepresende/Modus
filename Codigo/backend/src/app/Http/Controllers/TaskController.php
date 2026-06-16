<?php

namespace App\Http\Controllers;

use App\Models\Architect;
use App\Models\Step;
use App\Models\Task;
use App\Services\ProjectLogService;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    /**
     * Lista todas as tarefas de uma etapa.
     *
     * @param  App\Models\Step  $step
     * @return \Illuminate\Http\JsonResponse
     */
    public function index(Step $step)
    {
        return response()->json([
            'message' => 'Lista de tarefas da etapa.',
            'tasks'   => $step->tasks()->with('architects')->get(),
        ]);
    }

    /**
     * Cria uma nova tarefa para uma etapa.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  App\Models\Step  $step
     * @return \Illuminate\Http\JsonResponse
     */
    public function store(Request $request, Step $step)
    {
        $validated = $request->validate([
            'name'         => ['required', 'string', 'max:255'],
            'date_start'   => ['required', 'date'],
            'date_end'     => ['required', 'date', 'after_or_equal:date_start'],
            'status'       => ['sometimes', 'string', 'in:em_andamento,concluido,cancelado,atrasado'],
            'is_important' => ['sometimes', 'boolean'],
            'type_id'      => ['required', 'integer', 'exists:type_task,id'],
            'dependencies' => ['nullable', 'array'],
            'dependencies.*' => ['string'],
            'architects'   => ['nullable', 'array'],
            'architects.*' => ['integer', 'exists:architects,id'],
        ]);

        $validated['step_id'] = $step->id;

        $task = Task::create($validated);
        if (!empty($validated['architects'])) {
            $task->architects()->sync($validated['architects']);
        }

        ProjectLogService::log(
            action: "Criou a tarefa: {$task->name}",
            projectId: $step->project_id,
        );

        return response()->json([
            'message' => 'Tarefa criada com sucesso.',
            'task'    => $task->load('type'),
        ], 201);
    }

    /**
     * Exibe uma tarefa específica de uma etapa.
     *
     * @param  App\Models\Step  $step
     * @param  App\Models\Task  $task
     * @return \Illuminate\Http\JsonResponse
     */
    public function show(Step $step, Task $task)
    {
        if ($task->step_id !== $step->id) {
            return response()->json([
                'message' => 'Tarefa não encontrada para esta etapa.',
            ], 404);
        }

        return response()->json([
            'message' => 'Detalhes da tarefa.',
            'task'    => $task->load('type'),
        ]);
    }

    /**
    * Atualiza uma tarefa específica de uma etapa.
    *
    * @param  \Illuminate\Http\Request  $request
    * @param  \App\Models\Step  $step
    * @param  \App\Models\Task  $task
    * @return \Illuminate\Http\JsonResponse
    */
    public function update(Request $request, Step $step, Task $task)
    {
        if ($task->step_id !== $step->id) {
            return response()->json([
                'message' => 'Tarefa não encontrada para esta etapa.',
            ], 404);
        }

        $validated = $request->validate([
            'name'           => ['sometimes', 'string', 'max:255'],
            'date_start'     => ['sometimes', 'date'],
            'date_end'       => ['sometimes', 'date', 'after_or_equal:date_start'],
            'status'         => ['sometimes', 'string', 'in:em_andamento,concluido,cancelado,atrasado'],
            'is_important'   => ['sometimes', 'boolean'],
            'type_id'        => ['sometimes', 'integer', 'exists:type_task,id'],
            'dependencies'   => ['nullable', 'array'],
            'dependencies.*' => ['string'],
            'architects'     => ['nullable', 'array'],
            'architects.*'   => ['integer', 'exists:architects,id'],
        ]);

        $task->fill($validated);

        $changes = [];

        foreach ($task->getDirty() as $field => $newValue) {
            $oldValue = $task->getOriginal($field);

            $changes[] = "{$field}: '{$oldValue}' → '{$newValue}'";
        }

        $task->save();

        if ($request->has('architects')) {
            $oldArchitects = $task->architects()->pluck('name')->sort()->values()->toArray();

            $task->architects()->sync($validated['architects'] ?? []);

            $newArchitects = $task->architects()->pluck('name')->sort()->values()->toArray();

            if ($oldArchitects !== $newArchitects) {
                $changes[] = "architects: [" . implode(', ', $oldArchitects) . "] → [" . implode(', ', $newArchitects) . "]";
            }
        }

        if (!empty($changes)) {
            ProjectLogService::log(
                action: "Atualizou a tarefa '{$task->name}': " . implode(', ', $changes),
                projectId: $step->project_id,
            );
        }

        return response()->json([
            'message' => 'Tarefa atualizada com sucesso.',
            'task' => $task->load(['type', 'architects']),
        ]);
    }

    /**
     * Remove uma tarefa específica de uma etapa.
     * 
     * Regras:
     * 1. Se a tarefa TEM dependências (ela mesma depende de outras), BLOQUEIA delete
     * 2. Se a tarefa NÃO tem dependências:
     *    - Verifica se outras tarefas dependem dela
     *    - Se houver, atualiza removendo a referência
     *    - Depois deleta a tarefa
     *
     * @param  App\Models\Step  $step
     * @param  App\Models\Task  $task
     * @return \Illuminate\Http\JsonResponse
     */
    public function destroy(Step $step, Task $task)
    {
        // Valida se a tarefa pertence à etapa
        if ($task->step_id !== $step->id) {
            return response()->json([
                'message' => 'Tarefa não encontrada para esta etapa.',
            ], 404);
        }
 
        // ── VALIDAÇÃO 1: Se a tarefa TEM dependências, BLOQUEIA ──────────────────
        if ($task->dependencies && count($task->dependencies) > 0) {
            return response()->json([
                'message' => 'Não é possível excluir a tarefa porque ela possui dependências.',
                'dependencies' => $task->dependencies,
                'hint' => 'Complete ou remova as dependências antes de deletar esta tarefa.'
            ], 400);
        }
 
        $taskId = $task->id;
        $taskIdString = (string) $taskId; // Converter para string para buscar no JSON
        $taskName = $task->name;
        $projectId = $step->project_id;
 
        try {
            // ── VERIFICAÇÃO 2: Encontrar tarefas que DEPENDEM desta tarefa ──────────
            // Busca por inteiro E por string (pois pode estar armazenado de ambas as formas)
            $dependentTasks = Task::where('step_id', $step->id)
                ->where(function ($query) use ($taskId, $taskIdString) {
                    $query->whereJsonContains('dependencies', $taskId)
                          ->orWhereJsonContains('dependencies', $taskIdString);
                })
                ->get();
 
            // ── ATUALIZAR: Remover a referência de cada tarefa dependente ──────────
            foreach ($dependentTasks as $dependentTask) {
                // Pega o array de dependências atual
                $currentDependencies = $dependentTask->dependencies ?? [];
                
                // Remove a tarefa sendo deletada (por inteiro OU string)
                $updatedDependencies = array_filter(
                    $currentDependencies,
                    fn($id) => $id !== $taskId && $id !== $taskIdString
                );
                
                // Re-indexa o array (remove índices vazios)
                $updatedDependencies = array_values($updatedDependencies);
                
                // Atualiza a tarefa
                $dependentTask->update([
                    'dependencies' => count($updatedDependencies) > 0 ? $updatedDependencies : null
                ]);
            }
 
            // ── DELETAR: Remove a tarefa ──────────────────────────────────────────
            $task->delete();
 
            // ── LOGGING: Registra a ação ──────────────────────────────────────────
            $logMessage = "Removeu a tarefa: {$taskName}";
            
            // Se havia tarefas dependentes, adiciona informação ao log
            if ($dependentTasks->count() > 0) {
                $logMessage .= " (removidas referências em {$dependentTasks->count()} tarefas)";
            }
            
            ProjectLogService::log(
                action: $logMessage,
                projectId: $projectId,
            );
 
            return response()->json([
                'message' => 'Tarefa removida com sucesso.',
                'dependencies_removed_from' => $dependentTasks->count(),
            ]);
 
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Erro ao remover a tarefa.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
 
    /**
     * Atualizar dependências de uma tarefa.
     * 
     * Exemplo de payload:
     * {
     *   "dependencies": [1, 3, 5]
     * }
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  App\Models\Step  $step
     * @param  App\Models\Task  $task
     * @return \Illuminate\Http\JsonResponse
     */
    public function updateDependencies(Request $request, Step $step, Task $task)
    {
        if ($task->step_id !== $step->id) {
            return response()->json([
                'message' => 'Tarefa não encontrada para esta etapa.',
            ], 404);
        }
 
        $validated = $request->validate([
            'dependencies' => ['nullable', 'array'],
            'dependencies.*' => ['integer', 'exists:tasks,id'],
        ]);
 
        try {
            // ── Validar que as dependências existem na mesma etapa ──────────────
            if ($validated['dependencies']) {
                $invalidDeps = [];
                
                foreach ($validated['dependencies'] as $depId) {
                    // Verifica se a tarefa depende de si mesma
                    if ($depId === $task->id) {
                        return response()->json([
                            'message' => 'Uma tarefa não pode depender de si mesma.',
                        ], 422);
                    }
                    
                    // Verifica se a dependência existe na mesma etapa
                    $depTask = Task::where('id', $depId)
                        ->where('step_id', $step->id)
                        ->first();
                    
                    if (!$depTask) {
                        $invalidDeps[] = $depId;
                    }
                }
                
                if (!empty($invalidDeps)) {
                    return response()->json([
                        'message' => 'Uma ou mais dependências não existem nesta etapa.',
                        'invalid_ids' => $invalidDeps,
                    ], 422);
                }
            }
 
            // ── Atualizar dependências ────────────────────────────────────────
            $oldDependencies = $task->dependencies ?? [];
            $newDependencies = $validated['dependencies'] ?? [];
            
            $task->update([
                'dependencies' => count($newDependencies) > 0 ? $newDependencies : null
            ]);
 
            // ── Registrar a mudança ───────────────────────────────────────────
            $changes = [];
            
            // Dependências removidas
            $removed = array_diff($oldDependencies, $newDependencies);
            if (!empty($removed)) {
                $changes[] = "removidas: " . implode(', ', $removed);
            }
            
            // Dependências adicionadas
            $added = array_diff($newDependencies, $oldDependencies);
            if (!empty($added)) {
                $changes[] = "adicionadas: " . implode(', ', $added);
            }
 
            if (!empty($changes)) {
                ProjectLogService::log(
                    action: "Atualizou dependências da tarefa '{$task->name}': " . implode('; ', $changes),
                    projectId: $step->project_id,
                );
            }
 
            return response()->json([
                'message' => 'Dependências atualizadas com sucesso.',
                'task' => $task,
            ]);
 
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Erro ao atualizar dependências.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}