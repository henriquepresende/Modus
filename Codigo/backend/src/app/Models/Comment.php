<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Comment extends Model
{
    use SoftDeletes;

    /**
    * The attributes that are mass assignable.
    *
    * @var list<string>
    */  
    protected $fillable = [
        'task_id',
        'architect_id',
        'message',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'message' => 'string',  
        ];
    }

    public function task()
    {
        return $this->belongsTo(Task::class);
    }

    public function architect()
    {
        return $this->belongsTo(Architect::class);
    }
}
