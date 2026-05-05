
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
  etapas?: IStep[];
  arquitetos?: IArquiteto[];
}


export interface IArquiteto {
  id: number;
  nome: string;
  email: string;
  CAU: string;
}