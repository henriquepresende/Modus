<?php

namespace App\Http\Controllers;

use App\Models\ProjectLog;
use App\Models\Project;
use Illuminate\Http\Request;

class ProjectLogController extends Controller
{
    /**
     * Retorna todos os logs.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function index(Request $request)
    {
        $logs = ProjectLog::with(['user', 'project'])
            ->latest()
            ->paginate($request->get('per_page', 10));

        return response()->json($logs);
    }

    /**
     * Lista apenas os logs de um projeto ESPECÍFICO.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \App\Models\Project  $project
     * @return \Illuminate\Http\JsonResponse
     */
    public function byProject(Request $request, Project $project)
    {
        $perPage = $request->get('per_page', 10);

        $logs = $project->logs()
            ->with('user')
            ->latest()
            ->paginate($perPage);

        return response()->json($logs);
    }
}