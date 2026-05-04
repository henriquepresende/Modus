// services/tasksService.ts
import { projetoMock } from './interfacesTasks';
import type { IProject, ITask } from './interfacesTasks';


export async function fetchProjeto(id: string): Promise<IProject> {
    return projetoMock;
}

export async function editarTarefa(
    tarefaId: string,
    dados: Partial<ITask>
): Promise<ITask> {


    const retorno = { id: tarefaId, ...dados } as ITask;
    console.log(retorno)
    return retorno
}

export async function cadastrarTarefa(
    etapaId: string,
    dados: Omit<ITask, 'id'>
): Promise<ITask> {
    const retorno = { id: crypto.randomUUID(), ...dados }
    console.log(retorno)
    return retorno
}

/*
// Mapping do que vier do backend → ITask
function mapTask(raw: any): ITask {
    return {
        id: String(raw.id),
        name: raw.name ?? raw.nome,
        start: new Date(raw.start ?? raw.data_inicio),
        end: new Date(raw.end ?? raw.data_fim),
        status: raw.status,
        type: raw.type ?? raw.tipo,
        important: raw.important ?? raw.importante ?? false,
        dependencies: raw.dependencies ?? raw.dependencias ?? [],
    };
}

// Mapping completo do projeto
function mapProjeto(raw: any): IProject {
    return {
        id: String(raw.id),
        nome: raw.nome ?? raw.name,
        etapas: (raw.etapas ?? raw.steps ?? []).map((etapa: any) => ({
            id: String(etapa.id),
            nome: etapa.nome ?? etapa.name,
            tarefas: (etapa.tarefas ?? etapa.tasks ?? []).map(mapTask),
        })),
    };
}
*/