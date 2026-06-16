import axiosIns from './axios'; 

/**
 * Busca todos os orçamentos vinculados a uma tarefa específica.
 */
export async function fetchBudgets(taskId: number): Promise<any[]> {
    const response = await axiosIns.get(`/tasks/${taskId}/budgets`);
    return response.data?.budgets || [];
}

/**
 * Cadastra um novo orçamento em uma tarefa.
 */
export async function cadastrarBudget(taskId: number, formData: FormData): Promise<any> {
    const response = await axiosIns.post(`/tasks/${taskId}/budgets`, formData);
    return response.data;
}

/**
 * Atualiza um orçamento existente (simulando PUT através do FormData).
 */
export async function editarBudget(taskId: number, budgetId: number, formData: FormData): Promise<any> {
    if (!formData.has('_method')) {
        formData.append('_method', 'PUT');
    }
    const response = await axiosIns.post(`/tasks/${taskId}/budgets/${budgetId}`, formData);
    return response.data;
}

/**
 * Remove um orçamento do sistema.
 */
export async function deletarBudget(taskId: number, budgetId: number): Promise<any> {
    const response = await axiosIns.delete(`/tasks/${taskId}/budgets/${budgetId}`);
    return response.data;
}