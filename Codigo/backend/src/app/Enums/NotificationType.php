<?php

namespace App\Enums;

enum NotificationType: string
{
    case ATRASO   = 'ATRASO';
    case NOVO     = 'NOVO';
    case PROXIMO  = 'PROXIMO';
    case ORCAMENTO = 'ORCAMENTO';
}