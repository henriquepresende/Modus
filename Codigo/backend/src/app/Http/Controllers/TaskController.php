<?php

namespace App\Http\Controllers;

use App\Models\Step;
use App\Models\Task;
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
            'tasks'   => $step->tasks,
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
     * @param  App\Models\Step  $step
     * @param  App\Models\Task  $task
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
            'architects'   => ['nullable', 'array'],
            'architects.*' => ['integer', 'exists:architects,id'],
            
        ]);

        if (!empty($validated['architects'])) {
            $task->architects()->sync($validated['architects']);
        }
        $task->update($validated);

        return response()->json([
            'message' => 'Tarefa atualizada com sucesso.',
            'task'    => $task->load('type'),
        ]);
    }

    /**
     * Remove uma tarefa específica de uma etapa.
     *
     * @param  App\Models\Step  $step
     * @param  App\Models\Task  $task
     * @return \Illuminate\Http\JsonResponse
     */
    public function destroy(Step $step, Task $task)
    {
        if ($task->step_id !== $step->id) {
            return response()->json([
                'message' => 'Tarefa não encontrada para esta etapa.',
            ], 404);
        }

        $task->delete();

        return response()->json([
            'message' => 'Tarefa removida com sucesso.',
        ]);
    }
}