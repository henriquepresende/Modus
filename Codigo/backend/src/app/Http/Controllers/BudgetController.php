<?php

namespace App\Http\Controllers;

use App\Models\Budget;
use App\Models\Task;
use Illuminate\Http\Request;

class BudgetController extends Controller
{
    /**
     * Lista todos os orçamentos de uma tarefa.
     *
     * @param  App\Models\Task  $task
     * @return \Illuminate\Http\JsonResponse
     */
    public function index(Task $task)
    {
        return response()->json([
            'message' => 'Lista de orçamentos da tarefa.',
            'budgets' => $task->budgets,
        ]);
    }

    /**
     * Cria um novo orçamento para uma tarefa.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  App\Models\Task  $task
     * @return \Illuminate\Http\JsonResponse
     */
    public function store(Request $request, Task $task)
    {
        $validated = $request->validate([
            'supplier'    => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'file'        => ['nullable', 'file', 'mimes:pdf,jpeg,png,jpg', 'max:5120'],
            'value'       => ['required', 'numeric', 'min:0'],
        ]);

        $file_path = null;
        if ($request->hasFile('file')) {
            $file_path = $request->file('file')->store('orcamentos', 'public');
        }

        $budget = Budget::create([
            'supplier'    => $validated['supplier'],
            'description' => $validated['description'] ?? null,
            'file_path'   => $file_path,
            'value'       => $validated['value'],
            'task_id'     => $task->id,
        ]);

        return response()->json([
            'message' => 'Orçamento criado com sucesso.',
            'budget'  => $budget,
        ], 201);
    }

    /**
     * Exibe um orçamento específico de uma tarefa.
     *
     * @param  App\Models\Task  $task
     * @param  App\Models\Budget  $budget
     * @return \Illuminate\Http\JsonResponse
     */
    public function show(Task $task, Budget $budget)
    {
        if ($budget->task_id !== $task->id) {
            return response()->json([
                'message' => 'Orçamento não encontrado para esta tarefa.',
            ], 404);
        }

        return response()->json([
            'message' => 'Detalhes do orçamento.',
            'budget'  => $budget,
        ]);
    }

    /**
     * Atualiza um orçamento específico de uma tarefa.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  App\Models\Task  $task
     * @param  App\Models\Budget  $budget
     * @return \Illuminate\Http\JsonResponse
     */
    public function update(Request $request, Task $task, Budget $budget)
    {
        if ($budget->task_id !== $task->id) {
            return response()->json([
                'message' => 'Orçamento não encontrado para esta tarefa.',
            ], 404);
        }

        $validated = $request->validate([
            'supplier'    => ['sometimes', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'file'        => ['nullable', 'file', 'mimes:pdf,jpeg,png,jpg', 'max:5120'],
            'value'       => ['sometimes', 'numeric', 'min:0'],
            'status'      => ['sometimes', 'string', 'in:aprovado,recusado,pendente'],
        ]);

        $file_path = $budget->file_path;
        if ($request->hasFile('file')) {
            $file_path = $request->file('file')->store('orcamentos', 'public');
        }

        $budget->update([
            'supplier'    => $validated['supplier']    ?? $budget->supplier,
            'description' => $validated['description'] ?? $budget->description,
            'file_path'   => $file_path,
            'value'       => $validated['value']       ?? $budget->value,
            'status'      => $validated['status']      ?? $budget->status,
        ]);

        return response()->json([
            'message' => 'Orçamento atualizado com sucesso.',
            'budget'  => $budget,
        ]);
    }

    /**
     * Remove um orçamento específico de uma tarefa.
     *
     * @param  App\Models\Task  $task
     * @param  App\Models\Budget  $budget
     * @return \Illuminate\Http\JsonResponse
     */
    public function destroy(Task $task, Budget $budget)
    {
        if ($budget->task_id !== $task->id) {
            return response()->json([
                'message' => 'Orçamento não encontrado para esta tarefa.',
            ], 404);
        }

        $budget->delete();

        return response()->json([
            'message' => 'Orçamento removido com sucesso.',
        ]);
    }
}