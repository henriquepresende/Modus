<?php

namespace App\Http\Controllers;

use App\Enums\NotificationType;
use App\Models\Notification;
use App\Models\Task;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\Rules\Enum;

class NotificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $notifications = Notification::whereHas('task', function ($query) use ($request) {
                $query->whereHas('architects', function ($q) use ($request) {
                    $q->where('architects.id', $request->user()->id);
                });
            })
            ->with(['task:id,name'])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($notifications);
    }

    public function byTask(Request $request, Task $task): JsonResponse
    {
        if (!$request->user()->tasks()->where('tasks.id', $task->id)->exists()) {
            return response()->json(['message' => 'Acesso negado.'], 403);
        }

        return response()->json(
            $task->notifications()->orderBy('created_at', 'desc')->get()
        );
    }

    public function show(Request $request, Notification $notification): JsonResponse
    {
        if (!$request->user()->tasks()->where('tasks.id', $notification->task_id)->exists()) {
            return response()->json(['message' => 'Acesso negado.'], 403);
        }

        return response()->json($notification->load('task:id,name'));
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title'   => 'nullable|string|max:255',
            'message' => 'nullable|string',
            'task_id' => 'required|exists:tasks,id',
            'type'    => ['required', new Enum(NotificationType::class)],
        ]);

        if (!$request->user()->tasks()->where('tasks.id', $validated['task_id'])->exists()) {
            return response()->json(['message' => 'Acesso negado.'], 403);
        }

        return response()->json(Notification::create($validated), 201);
    }

    public function markAsRead(Request $request, Notification $notification): JsonResponse
    {
        if (!$request->user()->tasks()->where('tasks.id', $notification->task_id)->exists()) {
            return response()->json(['message' => 'Acesso negado.'], 403);
        }

        $notification->update(['is_read' => true]);

        return response()->json($notification);
    }

    public function markAllAsRead(Request $request): JsonResponse
    {
        $taskIds = $request->user()->tasks()->pluck('tasks.id');

        Notification::whereIn('task_id', $taskIds)
            ->where('is_read', false)
            ->update(['is_read' => true]);

        return response()->json(['message' => 'Todas as notificações foram marcadas como lidas.']);
    }

    public function destroy(Request $request, Notification $notification): JsonResponse
    {
        if (!$request->user()->tasks()->where('tasks.id', $notification->task_id)->exists()) {
            return response()->json(['message' => 'Acesso negado.'], 403);
        }

        $notification->delete();

        return response()->json(['message' => 'Notificação removida com sucesso.']);
    }
}