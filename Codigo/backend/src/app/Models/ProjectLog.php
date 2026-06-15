<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProjectLog extends Model
{
     protected $table = 'projects_logs';
 
    protected $fillable = [
        'user_id',
        'project_id',
        'action',
    ];
 
    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];
 
    public function user()
    {
        return $this->belongsTo(User::class);
    }
 
    public function project()
    {
        return $this->belongsTo(Project::class);
    }
}
