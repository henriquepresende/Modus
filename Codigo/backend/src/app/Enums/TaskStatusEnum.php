<?php

namespace App\Enums;

enum TaskStatusEnum: string
{
    case CONCLUIDA = 'concluida';
    case EM_ANDAMENTO = 'em_andamento';
    case BLOQUEADA = 'bloqueada';
    case DEPENDENTE = 'dependente';
}
