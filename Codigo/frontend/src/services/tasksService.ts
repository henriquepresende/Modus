// services/tasksService.ts
import axios from 'axios';
import axiosIns from './axios';
import type { IProject, ITask, IArquiteto, ITypeTask, IAddress } from './interfacesTasks';

export async function fetchProjeto(id: string): Promise<IProject> {
    try {
        const [resProject, resTypes, resSteps] = await Promise.all([
            axiosIns.get(`/projects/${id}`),
            axiosIns.get(`/type-tasks`),
            axiosIns.get(`/projects/${id}/steps`)
        ]);

        const project = resProject.data.project;
        const steps = resSteps.data.steps ?? [];

        const tasksPromises = steps.map((s: {id: number}) => axiosIns.get(`/steps/${s.id}/tasks`));
        const archsPromises = (project.architects ?? []).map((a: {id: number}) => axiosIns.get(`/architects/${a.id}`));

        const [tasksResults, archsResults] = await Promise.all([
            Promise.all(tasksPromises),
            Promise.all(archsPromises)
        ]);

        const fullProject: IProject = getFullProject(
            resProject.data,
            resSteps.data,
            tasksResults.map(r => r.data),
            resTypes.data,
            archsResults.map(r => r.data)
        );

        console.log("PROJETO:", fullProject)
        return fullProject;
    } catch (err: unknown) {
        if (axios.isAxiosError(err)) {

            const mensagem =
                err.response?.data?.message ||
                "Tente novamente daqui a um tempo";
            throw new Error(mensagem)
        } else {
            throw new Error("Erro desconhecido")
        }
    }

}

export async function fetchTypesTasks(): Promise<ITypeTask[]> {

    try {
        const response = await axiosIns.get('/type-tasks')

        return response.data.types.map((item: any) => mapTypeTask(item))

    } catch (err: unknown) {
        if (axios.isAxiosError(err)) {

            const mensagem =
                err.response?.data?.message ||
                "Tente novamente daqui a um tempo";
            throw new Error(mensagem)
        } else {
            throw new Error("Erro desconhecido")
        }
    }
}

export async function cadastrarTarefa(etapaId: number, payload: any): Promise<ITask> {

    try {
        const response = await axiosIns.post(`/steps/${etapaId}/tasks`, payload)
        console.log(response.data.tasks)
        return response.data.tasks

    } catch (err: unknown) {
        if (axios.isAxiosError(err)) {

            const mensagem =
                err.response?.data?.message ||
                "Tente novamente daqui a um tempo";
            throw new Error(mensagem)
        } else {
            throw new Error("Erro desconhecido")
        }
    }

}

export async function editarTarefa(taskId: number, etapaId: number, payload: Record<string, any>): Promise<ITask> {
    try {
        const response = await axiosIns.put(`/steps/${etapaId}/tasks/${taskId}`, payload);
        console.log(response.data.task);
        return response.data.task;
    } catch (err: unknown) {
        if (axios.isAxiosError(err)) {
            const mensagem =
                err.response?.data?.message ||
                "Tente novamente daqui a um tempo";
            throw new Error(mensagem);
        } else {
            throw new Error("Erro desconhecido");
        }
    }
}

export async function deletarTarefa(etapaId: number, taskId: number): Promise<void> {
    try {
        const response = await axiosIns.delete(`/steps/${etapaId}/tasks/${taskId}`);
        const data = response.data
        return data.message
    } catch (err: unknown) {
        if (axios.isAxiosError(err)) {
            const mensagem =
                err.response?.data?.message ||
                "Tente novamente daqui a um tempo";
            throw new Error(mensagem);
        } else {
            throw new Error("Erro desconhecido");
        }
    }
}

const mapTypeTask = (raw: any): ITypeTask => ({
    id: raw.id,
    nome: raw.name ?? "Sem nome",
    cor: raw.color ?? "#3B82F6",
});

const mapArquiteto = (raw: any): IArquiteto => ({
    id: raw.id,
    nome: raw.name,
    email: raw.email,
    CAU: raw.cau,
});

const mapTask = (raw: any, allTypes: ITypeTask[]): ITask => {
    const foundType = allTypes.find(t => String(t.id) === String(raw.type_id));
    return {
        id: raw.id,
        name: raw.name ?? "Tarefa sem nome",
        start: new Date(raw.date_start),
        end: new Date(raw.date_end),
        status: raw.status ?? "pendente",
        important: raw.is_important ?? false,
        type: foundType ? [foundType] : [],
        dependencies: (raw.dependencies ?? []).map((item: unknown) => String(item)),
        responsaveis: (raw.architects ?? []).map((arch: any) => String(arch.user_id)),
    };
};

const mapAddress = (raw: any): IAddress => {
    return {
        logradouro: raw.logradouro,
        numero: raw.numero,
        bairro: raw.bairro,
        cidade: raw.cidade,
        estado: raw.estado,
        cep: raw.cep,
    };
};

export function getFullProject(
    resProject: any,
    resSteps: any,
    resTasks: any[],
    resTypes: any,
    resArchitects: any[],
): IProject {
    const projectData = resProject.project;
    const allTypes = (resTypes.types ?? []).map(mapTypeTask);

    return {
        id: projectData.id,
        nome: projectData.name,
        endereco: mapAddress(projectData.address),
        etapas: (resSteps.steps ?? []).map((step: any, index: number) => ({
            id: step.id,
            nome: step.name,
            tarefas: (resTasks[index]?.tasks ?? []).map((t: any) => mapTask(t, allTypes))
        })),
        arquitetos: resArchitects.map(data => mapArquiteto(data.architect)),
    };
}


