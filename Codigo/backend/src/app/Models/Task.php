<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Task extends Model
{
    use SoftDeletes;

     /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name', 
        'date_start',
        'date_end',
        'status',
        'is_important',
        'type_id',
        'dependencies',
        'step_id',
    ];
    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'name' => 'string',
            'date_start' => 'date', 
            'date_end' => 'date',
            'status' => 'string',
            'is_important' => 'boolean',
            'type_id' => 'integer',
            'step_id' => 'integer',
            'dependencies' => 'array',
        ];
    }
    
    public function type()
    {
        return $this->belongsTo(TypeTask::class, 'type_id');
    }

    public function step()
    {
        return $this->belongsTo(Step::class, 'step_id');
    }

    public function architects()
    {
        return $this->belongsToMany(Architect::class);
    }

    public function budgets()
    {
        return $this->hasMany(Budget::class);
    }

    public function comments()
    {
        return $this->hasMany(Comment::class);
    }

    public function files()
    {
        return $this->hasMany(File::class);
    }

    public function notifications()
    {
        return $this->hasMany(Notification::class);
    }
}
