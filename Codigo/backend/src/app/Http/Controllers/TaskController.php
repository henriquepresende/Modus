<?php

namespace App\Http\Controllers;

use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    /**
     * Lista as tarefas atribuídas ao usuário autenticado (arquiteto).
     */
    public function index(Request $request): JsonResponse
    {
        $tasks = Task::query()
            ->where('user_id', $request->user()->id)
            ->orderByRaw("CASE status
                WHEN 'em_andamento' THEN 1
                WHEN 'bloqueada' THEN 2
                WHEN 'dependente' THEN 3
                WHEN 'concluida' THEN 4
                ELSE 5 END")
            ->orderBy('due_date')
            ->orderByDesc('created_at')
            ->get();

        return response()->json([
            'message' => 'Lista de tarefas.',
            'tasks' => $tasks,
        ]);
    }
}
