<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Project extends Model
{
    use SoftDeletes;

     /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'client_id',
        'foto_path',
        'address_id',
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
            'foto_path' => 'string',
        ];
    }

    public function client()
    {
        return $this->belongsTo(Client::class);
    }

    public function address()
    {
        return $this->belongsTo(Address::class);
    }

    public function architects()
    {
        return $this->belongsToMany(Architect::class);
    }

    public function steps()
    {
        return $this->hasMany(Step::class);
    }

    public function logs()
    {
        return $this->hasMany(ProjectLog::class);
    }
}