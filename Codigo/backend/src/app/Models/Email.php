<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Email extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'id_architect',
        'id_client',
        'subject',
        'body',
    ];

    protected function casts(): array
    {
        return [
            'subject' => 'string',
            'body'    => 'string',
        ];
    }

    public function architect()
    {
        return $this->belongsTo(Architect::class, 'id_architect');
    }

    public function client()
    {
        return $this->belongsTo(Client::class, 'id_client');
    }

    public function files()
    {
        return $this->hasMany(FileEmail::class);
    }
}
