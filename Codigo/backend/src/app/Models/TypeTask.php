<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
class TypeTask extends Model
{
    use SoftDeletes;

    protected $table = 'type_task';

    /**
    * The attributes that are mass assignable.
    *
    * @var list<string>
    */
    protected $fillable = [
        'name',
        'color',    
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
            'color' => 'string',
        ];
    }

    public function tasks()
    {
        return $this->hasMany(Task::class, 'type_id');
    }
}
