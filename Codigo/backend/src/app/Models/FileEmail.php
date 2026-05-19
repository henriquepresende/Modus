<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class FileEmail extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'email_id',
        'name',
        'path',
        'mime_type',
        'size',
    ];

    protected function casts(): array
    {
        return [
            'name'      => 'string',
            'path'      => 'string',
            'mime_type' => 'string',
            'size'      => 'integer',
        ];
    }

    public function email()
    {
        return $this->belongsTo(Email::class);
    }
}
