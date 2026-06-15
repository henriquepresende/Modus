<?php

namespace App\Http\Controllers;

use App\Models\ProjectLog;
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
}