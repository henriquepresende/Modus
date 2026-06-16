
export interface ITask {
  id: number;
  name: string;
  start: Date;
  end: Date;
  status: string;
  important?: boolean;
  type: ITypeTask[];
  dependencies?: string[];
  responsaveis?: string[],
}

export interface ITypeTask {
  id: number;
  nome: string;
  cor: string;
}

export interface IStep {
  id: number;
  nome: string;
  tarefas: ITask[];
}

export interface IProject {
  id: number;
  nome: string;
  endereco: IAddress;
  etapas?: IStep[];
  arquitetos?: IArquiteto[];
}

export interface IAddress{
  logradouro: string,
  numero: number,
  complemento?: string,
  bairro: string,
  cidade: string,
  estado: string,
  cep: string,
}

export interface IArquiteto {
  id: number;
  nome: string;
  email: string;
  CAU: string;
}


const GANTT_CONFIG = {
  bar_height: 30,
  padding: 18,
  upper_header_height: 45,
  lower_header_height: 30,
} as const;

export const GANTT_ROW_HEIGHT = GANTT_CONFIG.bar_height + GANTT_CONFIG.padding;         // 48px — bate com .etapa-header e .tarefa-item
export const GANTT_HEADER_HEIGHT = GANTT_CONFIG.upper_header_height + GANTT_CONFIG.lower_header_height + 10; // 85px — bate com .aside-header-spacer