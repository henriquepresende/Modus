
export interface ITask {
  id: string;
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
  id: string;
  nome: string;
  cor: string;
}

export interface IStep {
  id: string;
  nome: string;
  tarefas: ITask[];
}

export interface IProject {
  id: string;
  nome: string;
  etapas: IStep[];
}
export const projetoMock: IProject = {
  id: '1',
  nome: 'Casinha Raio de Sol',
  etapas: [
    {
      id: '1',
      nome: 'Levantamento',
      tarefas: [
        {
          id: '1',
          name: 'Medição in loco',
          start: new Date('2026-04-28'),
          end: new Date('2026-05-02'),
          status: 'Concluído',
          type: [
            { id: '1', nome: 'tipo1', cor: '#b40000' }
          ],
          important: false,
          dependencies: [],
          // CAU do arquiteto responsável (Joaquim Antonio)
          responsaveis: ['A123456-7'],
        },
         {
          id: '12',
          name: 'Registro Fotográfico',
          start: new Date('2026-05-01'),
          end: new Date('2026-05-05'),
          status: 'Concluído',
          type: [
            { id: '2', nome: 'tipo2', cor: '#51b400' }
          ],
          important: false,
          dependencies: ['1'],
          responsaveis: ['A123456-7'],
        },
         {
          id: '13',
          name: 'Registro Fotográfico',
          start: new Date('2026-05-01'),
          end: new Date('2026-05-05'),
          status: 'Concluído',
          type: [
            { id: '2', nome: 'tipo2', cor: '#51b400' }
          ],
          important: false,
          dependencies: ['1'],
          responsaveis: ['A123456-7'],
        },
         {
          id: '14',
          name: 'Registro Fotográfico',
          start: new Date('2026-05-01'),
          end: new Date('2026-05-05'),
          status: 'Concluído',
          type: [
            { id: '2', nome: 'tipo2', cor: '#51b400' }
          ],
          important: false,
          dependencies: ['1'],
          responsaveis: ['A123456-7'],
        },
         {
          id: '15',
          name: 'Registro Fotográfico',
          start: new Date('2026-05-01'),
          end: new Date('2026-05-05'),
          status: 'Concluído',
          type: [
            { id: '2', nome: 'tipo2', cor: '#51b400' }
          ],
          important: false,
          dependencies: ['1'],
          responsaveis: ['A123456-7'],
        },
         {
          id: '16',
          name: 'Registro Fotográfico',
          start: new Date('2026-05-01'),
          end: new Date('2026-05-05'),
          status: 'Concluído',
          type: [
            { id: '2', nome: 'tipo2', cor: '#51b400' }
          ],
          important: false,
          dependencies: ['1'],
          responsaveis: ['A123456-7'],
        },
        {
          id: '17',
          name: 'Registro Fotográfico',
          start: new Date('2026-05-01'),
          end: new Date('2026-05-05'),
          status: 'Concluído',
          type: [
            { id: '2', nome: 'tipo2', cor: '#51b400' }
          ],
          important: false,
          dependencies: ['1'],
          responsaveis: ['A123456-7'],
        },
        {
          id: '18',
          name: 'Análise de Topografia',
          start: new Date('2026-05-03'),
          end: new Date('2026-05-08'),
          status: 'Em Progresso',
          type: [
            { id: '3', nome: 'tipo3', cor: '#2a00e6' }
          ],
          important: true,
          dependencies: ['1', '2'],
          // Exemplo de co-responsabilidade entre dois arquitetos
          responsaveis: ['A123456-7', 'A765432-1'],
        },
      ],
    },
    {
      id: '2',
      nome: 'Briefing',
      tarefas: [
        {
          id: '4',
          name: 'Reunião de Alinhamento',
          start: new Date('2026-05-06'),
          end: new Date('2026-05-07'),
          status: 'Em Progresso',
          type: [
            { id: '3', nome: 'tipo3', cor: '#2a00e6' }
          ],
          important: true,
          dependencies: ['3'],
          responsaveis: ['A123456-7'],
        },
      ],
    },
    {
      id: '3',
      nome: 'Anteprojeto',
      tarefas: [
        {
          id: '6',
          name: 'Estudo Preliminar',
          start: new Date('2026-05-13'),
          end: new Date('2026-05-20'),
          status: 'Aguardando',
          type: [
            { id: '3', nome: 'tipo3', cor: '#2a00e6' }
          ],
          important: false,
          dependencies: [],
          responsaveis: ['A765432-1'],
        },
        {
          id: '7',
          name: 'Modelagem 3D',
          start: new Date('2026-05-18'),
          end: new Date('2026-05-28'),
          status: 'Aguardando',
          type: [
            { id: '3', nome: 'tipo3', cor: '#2a00e6' }
          ],
          important: false,
          dependencies: [],
          responsaveis: ['A123456-7'],
        },
      ],
    },
    {
      id: '4',
      nome: 'Projeto Executivo',
      tarefas: [
        {
          id: '9',
          name: 'Plantas Técnicas',
          start: new Date('2026-06-03'),
          end: new Date('2026-06-12'),
          status: 'Aguardando',
          type: [
            { id: '3', nome: 'tipo3', cor: '#2a00e6' }
          ],
          important: true,
          dependencies: [],
          responsaveis: ['A123456-7', 'A765432-1'],
        },
      ],
    },
  ],
};