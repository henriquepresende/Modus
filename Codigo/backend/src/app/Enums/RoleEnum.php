<?php

namespace App\Enums;

enum RoleEnum:string
{
    case ADMIN = 'admin';
    case ARQUITETO = 'arquiteto';
    case CLIENTE = 'cliente';
}