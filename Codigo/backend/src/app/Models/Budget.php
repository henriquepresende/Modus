<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Budget extends Model
{
    use SoftDeletes;
    
    /**
    * The attributes that are mass assignable.
    *
    * @var list<string>
    */      
    protected $fillable = [
        'supplier',
        'description',
        'file_path',    
        'value',    
        'status',
        'task_id',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'supplier' => 'string',
            'description' => 'string',  
            'file_path' => 'string',
            'value' => 'decimal:2',
            'status' => 'string',
        ];
    }

    public function task()
    {
        return $this->belongsTo(Task::class);
    }
}
