<?php

namespace App\Http\Controllers;

use App\Models\Comment;
use App\Models\Task;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    /**
     * Lista todos os comentários de uma tarefa.
     *
     * @param  App\Models\Task  $task
     * @return \Illuminate\Http\JsonResponse
     */
    public function index(Task $task)
    {
        return response()->json([
            'message'  => 'Lista de comentários da tarefa.',
            'comments' => $task->comments()->with('architect')->get(),
        ]);
    }

    /**
     * Cria um novo comentário para uma tarefa.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  App\Models\Task  $task
     * @return \Illuminate\Http\JsonResponse
     */
    public function store(Request $request, Task $task)
    {
        $validated = $request->validate([
            'architect_id' => ['required', 'integer', 'exists:architects,id'],
            'message'      => ['required', 'string'],
        ]);

        $validated['task_id'] = $task->id;

        $comment = Comment::create($validated);

        return response()->json([
            'message' => 'Comentário criado com sucesso.',
            'comment' => $comment->load('architect'),
        ], 201);
    }

    /**
     * Exibe um comentário específico de uma tarefa.
     *
     * @param  App\Models\Task  $task
     * @param  App\Models\Comment  $comment
     * @return \Illuminate\Http\JsonResponse
     */
    public function show(Task $task, Comment $comment)
    {
        if ($comment->task_id !== $task->id) {
            return response()->json([
                'message' => 'Comentário não encontrado para esta tarefa.',
            ], 404);
        }

        return response()->json([
            'message' => 'Detalhes do comentário.',
            'comment' => $comment->load('architect'),
        ]);
    }

    /**
     * Atualiza um comentário específico de uma tarefa.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  App\Models\Task  $task
     * @param  App\Models\Comment  $comment
     * @return \Illuminate\Http\JsonResponse
     */
    public function update(Request $request, Task $task, Comment $comment)
    {
        if ($comment->task_id !== $task->id) {
            return response()->json([
                'message' => 'Comentário não encontrado para esta tarefa.',
            ], 404);
        }

        $validated = $request->validate([
            'message' => ['required', 'string'],
        ]);

        $comment->update($validated);

        return response()->json([
            'message' => 'Comentário atualizado com sucesso.',
            'comment' => $comment->load('architect'),
        ]);
    }

    /**
     * Remove um comentário específico de uma tarefa.
     *
     * @param  App\Models\Task  $task
     * @param  App\Models\Comment  $comment
     * @return \Illuminate\Http\JsonResponse
     */
    public function destroy(Task $task, Comment $comment)
    {
        if ($comment->task_id !== $task->id) {
            return response()->json([
                'message' => 'Comentário não encontrado para esta tarefa.',
            ], 404);
        }

        $comment->delete();

        return response()->json([
            'message' => 'Comentário removido com sucesso.',
        ]);
    }
}