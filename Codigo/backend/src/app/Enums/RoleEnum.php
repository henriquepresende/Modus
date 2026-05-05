<?php

namespace App\Enums;

enum RoleEnum:string
{
    case ADMIN = 'admin';
    case ARQUITETO = 'arquiteto';
    case CLIENTE = 'cliente';

    public function id(): int
    {
        // Retorna o ID de acordo com o valor do Enum
        return match($this) {
            self::ADMIN     => 1,
            self::ARQUITETO => 2,
            self::CLIENTE   => 3,
        };
    }
}