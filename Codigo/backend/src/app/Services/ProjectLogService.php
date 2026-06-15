<?php

namespace App\Services;

use App\Models\ProjectLog;
use Illuminate\Support\Facades\Auth;

class ProjectLogService
{
    public static function log(
        string $action,
        int $projectId,
    ): ProjectLog {
        return ProjectLog::create([
            'user_id' => Auth::id(),
            'project_id' => $projectId,
            'action' => $action,
        ]);
    }
}